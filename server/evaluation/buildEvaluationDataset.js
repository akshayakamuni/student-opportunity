const mongoose = require("mongoose");
require("dotenv").config();

const User = require("../models/User");
const Opportunity = require("../models/Opportunity");

const OUTPUT_FILE =
    "./evaluation/evaluationData.js";

function selectRelevantCandidates(
    user,
    opportunities
) {
    const studentSkills = new Set(
        (user.skills || []).map(skill =>
            String(skill).toLowerCase()
        )
    );

    return opportunities.map(opportunity => {
        const requiredSkills =
            opportunity.requiredSkills || [];

        let matchingSkills = 0;

        for (const skill of requiredSkills) {
            if (
                studentSkills.has(
                    String(skill).toLowerCase()
                )
            ) {
                matchingSkills++;
            }
        }

        const skillRatio =
            requiredSkills.length > 0
                ? matchingSkills /
                  requiredSkills.length
                : 0;

        return {
            studentId: user._id.toString(),
            opportunityId:
                opportunity._id.toString(),

            title:
                opportunity.title,

            requiredSkills,

            matchingSkills,

            skillRatio
        };
    });
}

async function buildEvaluationDataset() {
    try {
        await mongoose.connect(
            process.env.MONGO_URI
        );

        console.log(
            "MongoDB connected."
        );

        const users =
            await User.find().limit(10);

        const opportunities =
            await Opportunity.find({
                status: "Active"
            }).limit(50);

        if (users.length === 0) {
            throw new Error(
                "No users found."
            );
        }

        if (opportunities.length === 0) {
            throw new Error(
                "No active opportunities found."
            );
        }

        const candidatePairs = [];

        for (const user of users) {
            const candidates =
                selectRelevantCandidates(
                    user,
                    opportunities
                );

            candidatePairs.push(
                ...candidates
            );
        }

        candidatePairs.sort(
            (a, b) =>
                b.skillRatio -
                a.skillRatio
        );

        console.log(
            `Generated ${candidatePairs.length} candidate pairs.`
        );

        console.log(
            "\nTop candidate pairs:\n"
        );

        console.log(
            candidatePairs
                .slice(0, 20)
                .map(item => ({
                    studentId:
                        item.studentId,

                    opportunityId:
                        item.opportunityId,

                    title:
                        item.title,

                    matchingSkills:
                        item.matchingSkills,

                    skillRatio:
                        item.skillRatio
                }))
        );

        console.log(
            "\nThese pairs can now be manually labeled as relevant=true/false."
        );

    } catch (error) {
        console.error(
            "Failed to build evaluation dataset:"
        );

        console.error(
            error.message
        );
    } finally {
        await mongoose.connection.close();
    }
}

buildEvaluationDataset();