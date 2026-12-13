const express = require("express");

const Opportunity =
    require("../models/Opportunity");

const Application =
    require("../models/Application");

const authMiddleware =
    require("../middleware/authMiddleware");

const adminMiddleware =
    require("../middleware/adminMiddleware");

const {
    normalizeSkills
} = require("../utils/skillNormalizer");

const {
    notifyVerifiedUsersOfOpportunity
} = require("../services/notificationService");


const router =
    express.Router();


/*
====================================================
HELPERS
====================================================
*/

function cleanString(value) {

    if (
        value === undefined ||
        value === null
    ) {
        return "";
    }

    return String(
        value
    ).trim();
}


function normalizeOpportunityData(
    body
) {

    const data = {
        ...body
    };


    if (
        body.title !== undefined
    ) {
        data.title =
            cleanString(
                body.title
            );
    }


    if (
        body.organization !== undefined
    ) {
        data.organization =
            cleanString(
                body.organization
            );
    }


    if (
        body.description !== undefined
    ) {
        data.description =
            cleanString(
                body.description
            );
    }


    if (
        body.eligibility !== undefined
    ) {
        data.eligibility =
            cleanString(
                body.eligibility
            );
    }


    if (
        body.location !== undefined
    ) {
        data.location =
            cleanString(
                body.location
            );
    }


    if (
        body.teamSize !== undefined
    ) {
        data.teamSize =
            cleanString(
                body.teamSize
            );
    }


    if (
        body.participationMode !== undefined
    ) {
        data.participationMode =
            cleanString(
                body.participationMode
            );
    }


    if (
        body.applicationLink !== undefined
    ) {
        data.applicationLink =
            cleanString(
                body.applicationLink
            );
    }


    if (
        body.source !== undefined
    ) {
        data.source =
            cleanString(
                body.source
            );
    }


    if (
        body.sourceUrl !== undefined
    ) {
        data.sourceUrl =
            cleanString(
                body.sourceUrl
            );
    }


    if (
        Array.isArray(
            body.requiredSkills
        )
    ) {

        data.requiredSkills =
            normalizeSkills(
                body.requiredSkills
            );
    }


    if (
        Array.isArray(
            body.resources
        )
    ) {

        data.resources =
            body.resources
                .map(
                    resource =>
                        cleanString(
                            resource
                        )
                )
                .filter(Boolean);
    }


    return data;
}


/*
====================================================
CREATE OPPORTUNITY
POST /api/opportunities
ADMIN ONLY
====================================================
*/

router.post(
    "/",
    authMiddleware,
    adminMiddleware,
    async (req, res) => {

        try {

            const data =
                normalizeOpportunityData(
                    req.body
                );


            if (
                !data.title ||
                !data.organization ||
                !data.type
            ) {

                return res.status(400).json({
                    message:
                        "Title, organization and type are required."
                });
            }


            if (
                !data.source ||
                !data.sourceUrl
            ) {

                return res.status(400).json({
                    message:
                        "Source and source URL are required."
                });
            }


            const opportunity =
                new Opportunity(
                    data
                );


            await opportunity.save();


            try {

                await notifyVerifiedUsersOfOpportunity(
                    opportunity
                );

            } catch (notificationError) {

                console.error(
                    "Opportunity notification failed:",
                    notificationError
                );

            }


            return res.status(201).json({

                message:
                    "Opportunity created successfully",

                opportunity

            });

        } catch (error) {

            console.error(
                "Create opportunity error:",
                error
            );


            if (
                error.code === 11000
            ) {

                return res.status(400).json({
                    message:
                        "An opportunity from this source already exists."
                });
            }


            return res.status(500).json({
                message:
                    "Failed to create opportunity"
            });
        }
    }
);


/*
====================================================
GET ALL OPPORTUNITIES
GET /api/opportunities
====================================================
*/

router.get(
    "/",
    async (req, res) => {

        try {

            const {
                search,
                type,
                location,
                status,
                skills,
                sort,
                page = 1,
                limit = 10
            } = req.query;


            const filter = {};


            /*
            ------------------------------------------
            STATUS
            ------------------------------------------
            */

            if (status) {

                filter.status = {
                    $regex:
                        `^${String(status)}$`,

                    $options:
                        "i"
                };

            } else {

                filter.status =
                    "Active";
            }


            /*
            ------------------------------------------
            SEARCH
            ------------------------------------------
            */

            if (search) {

                const safeSearch =
                    String(search)
                        .trim();


                filter.$or = [

                    {
                        title: {
                            $regex:
                                safeSearch,

                            $options:
                                "i"
                        }
                    },

                    {
                        organization: {
                            $regex:
                                safeSearch,

                            $options:
                                "i"
                        }
                    },

                    {
                        description: {
                            $regex:
                                safeSearch,

                            $options:
                                "i"
                        }
                    },

                    {
                        requiredSkills: {
                            $regex:
                                safeSearch,

                            $options:
                                "i"
                        }
                    }

                ];
            }


            /*
            ------------------------------------------
            TYPE
            ------------------------------------------
            */

            if (type) {

                filter.type = {
                    $regex:
                        `^${String(type)}$`,

                    $options:
                        "i"
                };
            }


            /*
            ------------------------------------------
            LOCATION
            ------------------------------------------
            */

            if (location) {

                filter.location = {
                    $regex:
                        String(location).trim(),

                    $options:
                        "i"
                };
            }


            /*
            ------------------------------------------
            SKILLS
            ------------------------------------------
            */

            if (skills) {

                const skillList =
                    normalizeSkills(

                        String(skills)
                            .split(",")
                            .map(
                                skill =>
                                    skill.trim()
                            )
                            .filter(Boolean)

                    );


                if (
                    skillList.length > 0
                ) {

                    filter.requiredSkills = {
                        $all:
                            skillList
                    };
                }
            }


            /*
            ------------------------------------------
            PAGINATION
            ------------------------------------------
            */

            const pageNumber =
                Math.max(
                    Number(page) || 1,
                    1
                );


            const limitNumber =
                Math.min(
                    Math.max(
                        Number(limit) || 10,
                        1
                    ),
                    50
                );


            const skip =
                (
                    pageNumber - 1
                ) *
                limitNumber;


            /*
            ------------------------------------------
            SORT
            ------------------------------------------
            */

            let sortOption = {
                createdAt:
                    -1
            };


            if (
                sort ===
                "deadline"
            ) {

                sortOption = {
                    deadline:
                        1
                };

            } else if (
                sort ===
                "oldest"
            ) {

                sortOption = {
                    createdAt:
                        1
                };

            } else if (
                sort ===
                "latest"
            ) {

                sortOption = {
                    createdAt:
                        -1
                };
            }


            /*
            ------------------------------------------
            QUERY
            ------------------------------------------
            */

            const total =
                await Opportunity
                    .countDocuments(
                        filter
                    );


            const opportunities =
                await Opportunity
                    .find(
                        filter
                    )
                    .populate(
                        "resourceIds"
                    )
                    .sort(
                        sortOption
                    )
                    .skip(
                        skip
                    )
                    .limit(
                        limitNumber
                    );


            return res.status(200).json({

                opportunities,

                pagination: {

                    page:
                        pageNumber,

                    limit:
                        limitNumber,

                    total,

                    totalPages:
                        Math.ceil(
                            total /
                            limitNumber
                        )
                }

            });

        } catch (error) {

            console.error(
                "Get opportunities error:",
                error
            );


            return res.status(500).json({
                message:
                    "Failed to fetch opportunities"
            });
        }
    }
);


/*
====================================================
MY APPLICATIONS
GET /api/opportunities/my-applications
====================================================
*/

router.get(
    "/my-applications",
    authMiddleware,
    async (req, res) => {

        try {

            const applications =
                await Application
                    .find({
                        user:
                            req.userId
                    })
                    .populate(
                        "opportunity"
                    )
                    .sort({
                        createdAt:
                            -1
                    });


            return res.status(200).json({
                applications
            });

        } catch (error) {

            console.error(
                "Get applications error:",
                error
            );


            return res.status(500).json({
                message:
                    "Failed to fetch applications"
            });
        }
    }
);


/*
====================================================
UPDATE EXPIRED OPPORTUNITIES
PUT /api/opportunities/update-expired
====================================================
*/

router.put(
    "/update-expired",
    authMiddleware,
    adminMiddleware,
    async (req, res) => {

        try {

            const currentDate =
                new Date();


            const result =
                await Opportunity
                    .updateMany(

                        {
                            status:
                                "Active",

                            deadline:
                                {
                                    $lt:
                                        currentDate
                                }
                        },

                        {
                            $set: {
                                status:
                                    "Expired"
                            }
                        }

                    );


            return res.status(200).json({

                message:
                    "Expired opportunities updated successfully",

                updatedCount:
                    result.modifiedCount

            });

        } catch (error) {

            console.error(
                "Update expired opportunities error:",
                error
            );


            return res.status(500).json({
                message:
                    "Failed to update expired opportunities"
            });
        }
    }
);


/*
====================================================
GET ONE OPPORTUNITY
GET /api/opportunities/:id
====================================================
*/

router.get(
    "/:id",
    async (req, res) => {

        try {

            const opportunity =
                await Opportunity
                    .findById(
                        req.params.id
                    )
                    .populate(
                        "resourceIds"
                    );


            if (!opportunity) {

                return res.status(404).json({
                    message:
                        "Opportunity not found"
                });
            }


            /*
            Automatically reflect an expired
            deadline when the record is fetched.
            */

            if (
                opportunity.status ===
                    "Active" &&
                opportunity.deadline &&
                new Date(
                    opportunity.deadline
                ) < new Date()
            ) {

                opportunity.status =
                    "Expired";


                await opportunity.save();
            }


            return res.status(200).json({
                opportunity
            });

        } catch (error) {

            console.error(
                "Get opportunity error:",
                error
            );


            return res.status(500).json({
                message:
                    "Failed to fetch opportunity"
            });
        }
    }
);


/*
====================================================
UPDATE OPPORTUNITY
PUT /api/opportunities/:id
ADMIN ONLY
====================================================
*/

router.put(
    "/:id",
    authMiddleware,
    adminMiddleware,
    async (req, res) => {

        try {

            const data =
                normalizeOpportunityData(
                    req.body
                );


            const opportunity =
                await Opportunity
                    .findByIdAndUpdate(

                        req.params.id,

                        data,

                        {
                            new:
                                true,

                            runValidators:
                                true
                        }

                    );


            if (!opportunity) {

                return res.status(404).json({
                    message:
                        "Opportunity not found"
                });
            }


            return res.status(200).json({

                message:
                    "Opportunity updated successfully",

                opportunity

            });

        } catch (error) {

            console.error(
                "Update opportunity error:",
                error
            );


            if (
                error.code === 11000
            ) {

                return res.status(400).json({
                    message:
                        "Another opportunity with the same source already exists."
                });
            }


            return res.status(500).json({
                message:
                    "Failed to update opportunity"
            });
        }
    }
);


/*
====================================================
CLOSE OPPORTUNITY
PATCH /api/opportunities/:id/close
ADMIN ONLY
====================================================
*/

router.patch(
    "/:id/close",
    authMiddleware,
    adminMiddleware,
    async (req, res) => {

        try {

            const opportunity =
                await Opportunity
                    .findByIdAndUpdate(

                        req.params.id,

                        {
                            status:
                                "Closed"
                        },

                        {
                            new:
                                true
                        }
                    );


            if (!opportunity) {

                return res.status(404).json({
                    message:
                        "Opportunity not found"
                });
            }


            return res.status(200).json({

                message:
                    "Opportunity closed successfully",

                opportunity

            });

        } catch (error) {

            console.error(
                "Close opportunity error:",
                error
            );


            return res.status(500).json({
                message:
                    "Failed to close opportunity"
            });
        }
    }
);


/*
====================================================
DELETE OPPORTUNITY
DELETE /api/opportunities/:id
ADMIN ONLY
====================================================
*/

router.delete(
    "/:id",
    authMiddleware,
    adminMiddleware,
    async (req, res) => {

        try {

            const opportunity =
                await Opportunity
                    .findByIdAndDelete(
                        req.params.id
                    );


            if (!opportunity) {

                return res.status(404).json({
                    message:
                        "Opportunity not found"
                });
            }


            /*
            Remove associated applications.
            */

            await Application.deleteMany({
                opportunity:
                    opportunity._id
            });


            return res.status(200).json({
                message:
                    "Opportunity deleted successfully"
            });

        } catch (error) {

            console.error(
                "Delete opportunity error:",
                error
            );


            return res.status(500).json({
                message:
                    "Failed to delete opportunity"
            });
        }
    }
);


/*
====================================================
SAVE OPPORTUNITY
POST /api/opportunities/:id/save
====================================================
*/

router.post(
    "/:id/save",
    authMiddleware,
    async (req, res) => {

        try {

            const opportunity =
                await Opportunity.findById(
                    req.params.id
                );


            if (!opportunity) {

                return res.status(404).json({
                    message:
                        "Opportunity not found"
                });
            }


            if (
                opportunity.status !==
                "Active"
            ) {

                return res.status(400).json({
                    message:
                        "This opportunity is no longer active."
                });
            }


            const existingApplication =
                await Application.findOne({

                    user:
                        req.userId,

                    opportunity:
                        req.params.id
                });


            if (
                existingApplication
            ) {

                return res.status(400).json({
                    message:
                        "Opportunity already saved or applied"
                });
            }


            const application =
                new Application({

                    user:
                        req.userId,

                    opportunity:
                        req.params.id,

                    status:
                        "Saved"
                });


            await application.save();


            return res.status(201).json({

                message:
                    "Opportunity saved successfully",

                application

            });

        } catch (error) {

            if (error.code === 11000) {
                return res.status(409).json({
                    message:
                        "You have already saved or applied for this opportunity."
                });
            }

            console.error(
                "Save opportunity error:",
                error
            );


            return res.status(500).json({
                message:
                    "Failed to save opportunity"
            });
        }
    }
);


/*
====================================================
APPLY FOR OPPORTUNITY
PUT /api/opportunities/:id/apply
====================================================
*/

router.put(
    "/:id/apply",
    authMiddleware,
    async (req, res) => {

        try {

            const opportunity =
                await Opportunity.findById(
                    req.params.id
                );


            if (!opportunity) {

                return res.status(404).json({
                    message:
                        "Opportunity not found"
                });
            }


            if (
                opportunity.status !==
                "Active"
            ) {

                return res.status(400).json({
                    message:
                        "This opportunity is no longer active."
                });
            }


            const application =
                await Application.findOne({

                    user:
                        req.userId,

                    opportunity:
                        req.params.id
                });


            if (!application) {

                return res.status(400).json({
                    message:
                        "Please save the opportunity before applying."
                });
            }


            if (
                application.status ===
                "Applied"
            ) {

                return res.status(400).json({
                    message:
                        "Already applied for this opportunity"
                });
            }


            application.status =
                "Applied";


            application.appliedAt =
                new Date();


            await application.save();


            return res.status(200).json({

                message:
                    "Application submitted successfully",

                application

            });

        } catch (error) {

            console.error(
                "Apply opportunity error:",
                error
            );


            return res.status(500).json({
                message:
                    "Failed to apply for opportunity"
            });
        }
    }
);


/*
====================================================
UPDATE APPLICATION STATUS
PUT /api/opportunities/:id/status
====================================================
*/

router.put(
    "/:id/status",
    authMiddleware,
    async (req, res) => {

        try {

            const allowedStatuses = [

                "Saved",
                "Applied",
                "OA",
                "Interview",
                "Selected",
                "Rejected"

            ];


            const {
                status,
                oaDate,
                interviewDate
            } = req.body;


            if (
                !allowedStatuses.includes(
                    status
                )
            ) {

                return res.status(400).json({
                    message:
                        "Invalid application status"
                });
            }


            const application =
                await Application.findOne({

                    user:
                        req.userId,

                    opportunity:
                        req.params.id

                });


            if (!application) {

                return res.status(404).json({
                    message:
                        "Application not found"
                });
            }


            application.status =
                status;


            if (
                oaDate !== undefined
            ) {

                application.oaDate =
                    oaDate;
            }


            if (
                interviewDate !==
                undefined
            ) {

                application.interviewDate =
                    interviewDate;
            }


            await application.save();


            return res.status(200).json({

                message:
                    "Application status updated successfully",

                application

            });

        } catch (error) {

            console.error(
                "Update application status error:",
                error
            );


            return res.status(500).json({
                message:
                    "Failed to update application status"
            });
        }
    }
);


module.exports =
    router;