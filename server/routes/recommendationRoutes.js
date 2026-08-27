const express = require("express");

const User = require("../models/User");
const Opportunity = require("../models/Opportunity");

const authMiddleware = require("../middleware/authMiddleware");

const {
    rankRecommendations
} = require("../recommendation/recommendationService");

const router = express.Router();

/*
====================================================
GET PERSONALIZED RECOMMENDATIONS

GET /api/recommendations

Optional query parameters:

limit
type

Examples:

/api/recommendations

/api/recommendations?limit=5

/api/recommendations?type=Internship

/api/recommendations?type=Hackathon&limit=5
====================================================
*/

router.get(
    "/",
    authMiddleware,
    async (req, res) => {
        try {
            /*
            ========================================
            Find logged-in student
            ========================================
            */

            const user =
                await User.findById(
                    req.userId
                );

            if (!user) {
                return res.status(404).json({
                    message:
                        "User not found"
                });
            }


            /*
            ========================================
            Build opportunity filter
            ========================================
            */

            const filter = {
                status: "Active"
            };

            if (req.query.type) {
                filter.type = {
                    $regex:
                        `^${req.query.type}$`,
                    $options: "i"
                };
            }


            /*
            ========================================
            Get opportunities
            ========================================
            */

            const opportunities =
                await Opportunity.find(
                    filter
                ).populate(
                    "resourceIds"
                );


            /*
            ========================================
            Generate ranked recommendations
            ========================================
            */

            const recommendations =
                rankRecommendations(
                    user,
                    opportunities
                );


            /*
            ========================================
            Limit results
            ========================================
            */

            const requestedLimit =
                Number(
                    req.query.limit
                ) || 10;

            const limit =
                Math.min(
                    Math.max(
                        requestedLimit,
                        1
                    ),
                    50
                );


            const topRecommendations =
                recommendations.slice(
                    0,
                    limit
                );


            /*
            ========================================
            Return response
            ========================================
            */

            res.status(200).json({
                count:
                    topRecommendations.length,

                scoring: {
                    similarity: 25,
                    skills: 40,
                    preferences: 20,
                    eligibility: 10,
                    deadline: 5
                },

                recommendations:
                    topRecommendations
            });

        } catch (error) {
    console.error(
        "\n========== RECOMMENDATION ERROR =========="
    );

    console.error(
        error.stack
    );

    console.error(
        "=========================================\n"
    );

    res.status(500).json({
        message:
            "Failed to generate recommendations",

        error:
            error.message
    });
}
        }
    
);

module.exports = router;