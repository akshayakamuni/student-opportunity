const express = require("express");

const authMiddleware =
    require("../middleware/authMiddleware");

const Preparation =
    require("../models/Preparation");

const {
    generatePreparationPlan,
    getPreparationPlan
} = require("../preparation/preparationService");

const {
    calculateReadinessScore
} = require("../preparation/readinessEngine");

const router = express.Router();

/*
====================================================
GENERATE PREPARATION PLAN

POST /api/preparation/:opportunityId
====================================================
*/

router.post(
    "/:opportunityId",
    authMiddleware,
    async (req, res) => {
        try {
            const preparation =
                await generatePreparationPlan(
                    req.userId,
                    req.params.opportunityId
                );

            /*
            ========================================
            Calculate initial readiness
            ========================================
            */

            preparation.readinessScore =
                calculateReadinessScore(
                    preparation.skillCoverage,
                    preparation.overallProgress
                );

            await preparation.save();

            res.status(201).json({
                message:
                    "Preparation plan generated successfully",

                preparation
            });
        } catch (error) {
            if (
                error.message ===
                "User not found"
            ) {
                return res.status(404).json({
                    message:
                        "User not found"
                });
            }

            if (
                error.message ===
                "Opportunity not found"
            ) {
                return res.status(404).json({
                    message:
                        "Opportunity not found"
                });
            }

            res.status(500).json({
                message:
                    "Failed to generate preparation plan",

                error:
                    error.message
            });
        }
    }
);

/*
====================================================
GET ALL PREPARATION PLANS FOR CURRENT USER

GET /api/preparation
====================================================
*/

router.get(
    "/",
    authMiddleware,
    async (req, res) => {
        try {
            const preparations =
                await Preparation.find({
                    user: req.userId
                })
                    .populate("opportunity")
                    .sort({
                        updatedAt: -1
                    });

            res.status(200).json({
                preparations
            });
        } catch (error) {
            res.status(500).json({
                message:
                    "Failed to fetch preparation plans",

                error:
                    error.message
            });
        }
    }
);

/*
====================================================
GET EXISTING PREPARATION PLAN

GET /api/preparation/:opportunityId
====================================================
*/

router.get(
    "/:opportunityId",
    authMiddleware,
    async (req, res) => {
        try {
            const preparation =
                await getPreparationPlan(
                    req.userId,
                    req.params.opportunityId
                );

            if (!preparation) {
                return res.status(404).json({
                    message:
                        "Preparation plan not found"
                });
            }

            res.status(200).json({
                preparation
            });
        } catch (error) {
            res.status(500).json({
                message:
                    "Failed to fetch preparation plan",

                error:
                    error.message
            });
        }
    }
);

/*
====================================================
UPDATE PREPARATION PROGRESS

PATCH /api/preparation/:opportunityId/progress

Body:

{
    "skill": "Docker",
    "progress": 50
}
====================================================
*/

router.patch(
    "/:opportunityId/progress",
    authMiddleware,
    async (req, res) => {
        try {
            const {
                skill,
                progress
            } = req.body;

            if (!skill) {
                return res.status(400).json({
                    message:
                        "Skill is required"
                });
            }

            const numericProgress =
                Number(progress);

            if (
                Number.isNaN(
                    numericProgress
                ) ||
                numericProgress < 0 ||
                numericProgress > 100
            ) {
                return res.status(400).json({
                    message:
                        "Progress must be between 0 and 100"
                });
            }

            const preparation =
                await Preparation.findOne({
                    user:
                        req.userId,

                    opportunity:
                        req.params.opportunityId
                });

            if (!preparation) {
                return res.status(404).json({
                    message:
                        "Preparation plan not found"
                });
            }

            const item =
                preparation.plan.find(
                    planItem =>
                        planItem.skill
                            .toLowerCase() ===
                        skill
                            .toLowerCase()
                );

            if (!item) {
                return res.status(404).json({
                    message:
                        "Preparation skill not found"
                });
            }

            /*
            ========================================
            Determine status automatically
            ========================================
            */

            if (
                numericProgress === 100
            ) {
                item.status =
                    "Completed";
            } else if (
                numericProgress > 0
            ) {
                item.status =
                    "In Progress";
            } else {
                item.status =
                    "Not Started";
            }

            item.progress =
                numericProgress;

            /*
            ========================================
            Calculate overall preparation progress
            ========================================
            */

            if (
                preparation.plan.length === 0
            ) {
                preparation.overallProgress =
                    100;
            } else {
                const totalProgress =
                    preparation.plan.reduce(
                        (
                            total,
                            planItem
                        ) =>
                            total +
                            planItem.progress,
                        0
                    );

                preparation.overallProgress =
                    Math.round(
                        totalProgress /
                        preparation.plan.length
                    );
            }

            /*
            ========================================
            Calculate readiness
            ========================================
            */

            preparation.readinessScore =
                calculateReadinessScore(
                    preparation.skillCoverage,
                    preparation.overallProgress
                );

            await preparation.save();

            res.status(200).json({
                message:
                    "Preparation progress updated successfully",

                overallProgress:
                    preparation.overallProgress,

                readinessScore:
                    preparation.readinessScore,

                preparation
            });
        } catch (error) {
            res.status(500).json({
                message:
                    "Failed to update preparation progress",

                error:
                    error.message
            });
        }
    }
);

module.exports = router;