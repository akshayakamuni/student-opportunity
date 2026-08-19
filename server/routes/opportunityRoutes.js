const express = require("express");

const Opportunity = require("../models/Opportunity");
const Application = require("../models/Application");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();

/*
====================================================
CREATE OPPORTUNITY
POST /api/opportunities
Admin only
====================================================
*/
router.post(
    "/",
    authMiddleware,
    adminMiddleware,
    async (req, res) => {
        try {
            const opportunity = new Opportunity(req.body);

            await opportunity.save();

            res.status(201).json({
                message: "Opportunity created successfully",
                opportunity
            });
        } catch (error) {
            res.status(500).json({
                message: "Failed to create opportunity",
                error: error.message
            });
        }
    }
);

/*
====================================================
GET ALL OPPORTUNITIES
GET /api/opportunities

Query parameters:
search
type
location
status
skills
sort
page
limit

Examples:

/api/opportunities?search=machine learning

/api/opportunities?type=Hackathon

/api/opportunities?skills=Python,React

/api/opportunities?location=Online

/api/opportunities?status=Active

/api/opportunities?sort=deadline

/api/opportunities?page=1&limit=10
====================================================
*/
router.get("/", async (req, res) => {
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
        -----------------------------
        Search
        -----------------------------
        */
        if (search) {
            filter.$or = [
                {
                    title: {
                        $regex: search,
                        $options: "i"
                    }
                },
                {
                    organization: {
                        $regex: search,
                        $options: "i"
                    }
                },
                {
                    description: {
                        $regex: search,
                        $options: "i"
                    }
                }
            ];
        }

        /*
        -----------------------------
        Type filter
        -----------------------------
        */
        if (type) {
            filter.type = {
                $regex: `^${type}$`,
                $options: "i"
            };
        }

        /*
        -----------------------------
        Location filter
        -----------------------------
        */
        if (location) {
            filter.location = {
                $regex: location,
                $options: "i"
            };
        }

        /*
        -----------------------------
        Status filter
        -----------------------------
        */
        if (status) {
            filter.status = {
                $regex: `^${status}$`,
                $options: "i"
            };
        }

        /*
        -----------------------------
        Skills filter

        Example:
        ?skills=Python,React

        Requires all requested skills.
        -----------------------------
        */
        if (skills) {
            const skillList = skills
                .split(",")
                .map(skill => skill.trim())
                .filter(Boolean);

            if (skillList.length > 0) {
                filter.requiredSkills = {
                    $all: skillList
                };
            }
        }

        /*
        -----------------------------
        Pagination
        -----------------------------
        */
        const pageNumber = Math.max(Number(page), 1);
        const limitNumber = Math.min(
            Math.max(Number(limit), 1),
            50
        );

        const skip = (pageNumber - 1) * limitNumber;

        /*
        -----------------------------
        Sorting
        -----------------------------
        */
        let sortOption = {
            createdAt: -1
        };

        if (sort === "deadline") {
            sortOption = {
                deadline: 1
            };
        }

        if (sort === "latest") {
            sortOption = {
                createdAt: -1
            };
        }

        if (sort === "oldest") {
            sortOption = {
                createdAt: 1
            };
        }

        /*
        -----------------------------
        Get total count
        -----------------------------
        */
        const total = await Opportunity.countDocuments(filter);

        /*
        -----------------------------
        Get opportunities
        -----------------------------
        */
        const opportunities = await Opportunity.find(filter)
            .sort(sortOption)
            .skip(skip)
            .limit(limitNumber);

        res.status(200).json({
            opportunities,
            pagination: {
                page: pageNumber,
                limit: limitNumber,
                total,
                totalPages: Math.ceil(
                    total / limitNumber
                )
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch opportunities",
            error: error.message
        });
    }
});

/*
====================================================
GET CURRENT USER'S APPLICATIONS
IMPORTANT:
This must appear BEFORE /:id
====================================================
GET /api/opportunities/my-applications
====================================================
*/
router.get(
    "/my-applications",
    authMiddleware,
    async (req, res) => {
        try {
            const applications = await Application.find({
                user: req.userId
            }).populate("opportunity");

            res.status(200).json({
                applications
            });
        } catch (error) {
            res.status(500).json({
                message: "Failed to fetch applications",
                error: error.message
            });
        }
    }
);

/*
====================================================
UPDATE EXPIRED OPPORTUNITIES
IMPORTANT:
This must appear BEFORE PUT /:id
====================================================
PUT /api/opportunities/update-expired

Later this will be automated by a scheduled job.
====================================================
*/
router.put(
    "/update-expired",
    async (req, res) => {
        try {
            const currentDate = new Date();

            const result = await Opportunity.updateMany(
                {
                    status: "Active",
                    deadline: {
                        $lt: currentDate
                    }
                },
                {
                    $set: {
                        status: "Expired"
                    }
                }
            );

            res.status(200).json({
                message:
                    "Expired opportunities updated successfully",
                updatedCount: result.modifiedCount
            });

        } catch (error) {
            res.status(500).json({
                message:
                    "Failed to update expired opportunities",
                error: error.message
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
router.get("/:id", async (req, res) => {
    try {
        const opportunity =
            await Opportunity.findById(req.params.id);

        if (!opportunity) {
            return res.status(404).json({
                message: "Opportunity not found"
            });
        }

        res.status(200).json({
            opportunity
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch opportunity",
            error: error.message
        });
    }
});

/*
====================================================
UPDATE OPPORTUNITY
PUT /api/opportunities/:id
Admin only
====================================================
*/
router.put(
    "/:id",
    authMiddleware,
    adminMiddleware,
    async (req, res) => {
        try {
            const opportunity =
                await Opportunity.findByIdAndUpdate(
                    req.params.id,
                    req.body,
                    {
                        new: true,
                        runValidators: true
                    }
                );

            if (!opportunity) {
                return res.status(404).json({
                    message: "Opportunity not found"
                });
            }

            res.status(200).json({
                message:
                    "Opportunity updated successfully",
                opportunity
            });

        } catch (error) {
            res.status(500).json({
                message:
                    "Failed to update opportunity",
                error: error.message
            });
        }
    }
);

/*
====================================================
DELETE OPPORTUNITY
DELETE /api/opportunities/:id
Admin only
====================================================
*/
router.delete(
    "/:id",
    authMiddleware,
    adminMiddleware,
    async (req, res) => {
        try {
            const opportunity =
                await Opportunity.findByIdAndDelete(
                    req.params.id
                );

            if (!opportunity) {
                return res.status(404).json({
                    message: "Opportunity not found"
                });
            }

            res.status(200).json({
                message:
                    "Opportunity deleted successfully"
            });

        } catch (error) {
            res.status(500).json({
                message:
                    "Failed to delete opportunity",
                error: error.message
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
                await Opportunity.findById(req.params.id);

            if (!opportunity) {
                return res.status(404).json({
                    message: "Opportunity not found"
                });
            }

            const existingApplication =
                await Application.findOne({
                    user: req.userId,
                    opportunity: req.params.id
                });

            if (existingApplication) {
                return res.status(400).json({
                    message:
                        "Opportunity already saved or applied"
                });
            }

            const application = new Application({
                user: req.userId,
                opportunity: req.params.id,
                status: "Saved"
            });

            await application.save();

            res.status(201).json({
                message:
                    "Opportunity saved successfully",
                application
            });

        } catch (error) {
            res.status(500).json({
                message:
                    "Failed to save opportunity",
                error: error.message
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
                await Opportunity.findById(req.params.id);

            if (!opportunity) {
                return res.status(404).json({
                    message: "Opportunity not found"
                });
            }

            const application =
                await Application.findOne({
                    user: req.userId,
                    opportunity: req.params.id
                });

            if (!application) {
                return res.status(400).json({
                    message:
                        "Please save the opportunity before applying"
                });
            }

            if (application.status === "Applied") {
                return res.status(400).json({
                    message:
                        "Already applied for this opportunity"
                });
            }

            application.status = "Applied";
            application.appliedAt = new Date();

            await application.save();

            res.status(200).json({
                message:
                    "Application status updated successfully",
                application
            });

        } catch (error) {
            res.status(500).json({
                message:
                    "Failed to apply for opportunity",
                error: error.message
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

            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    message:
                        "Invalid application status"
                });
            }

            const application =
                await Application.findOne({
                    user: req.userId,
                    opportunity: req.params.id
                });

            if (!application) {
                return res.status(404).json({
                    message:
                        "Application not found"
                });
            }

            application.status = status;

            if (oaDate !== undefined) {
                application.oaDate = oaDate;
            }

            if (interviewDate !== undefined) {
                application.interviewDate =
                    interviewDate;
            }

            await application.save();

            res.status(200).json({
                message:
                    "Application status updated successfully",
                application
            });

        } catch (error) {
            res.status(500).json({
                message:
                    "Failed to update application status",
                error: error.message
            });
        }
    }
);

module.exports = router;