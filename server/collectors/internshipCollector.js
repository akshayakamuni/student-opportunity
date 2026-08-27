const axios = require("axios");
const cheerio = require("cheerio");

const Opportunity = require("../models/Opportunity");
const {
    notifyVerifiedUsersOfOpportunity
} = require("../services/notificationService");

const {
    normalizeOpportunity
} = require("./normalizer");

const {
    extractSkillsFromText
} = require("./skills");

const collectorConfig = require("./config");

const UNSTOP_INTERNSHIPS_URL =
    "https://api.unstop.com/internship";

const BASE_URL =
    "https://api.unstop.com";

function sleep(ms) {
    return new Promise(resolve => {
        setTimeout(resolve, ms);
    });
}

/*
====================================================
FETCH PAGE
====================================================
*/

async function fetchPage(url) {
    const response = await axios.get(url, {
        headers: {
            "User-Agent":
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/151.0.0.0 Safari/537.36",

            "Accept":
                "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
        },

        timeout:
            collectorConfig.requestTimeout
    });

    return response.data;
}

/*
====================================================
CLEAN TEXT
====================================================
*/

function cleanText(text) {
    if (!text) {
        return null;
    }

    return text
        .replace(/\s+/g, " ")
        .trim();
}

/*
====================================================
EXTRACT INTERNSHIP LINKS
====================================================
*/

function extractInternshipLinks(html) {
    const $ = cheerio.load(html);

    const links = new Set();

    $("a[href]").each((index, element) => {
        const href = $(element).attr("href");

        if (!href) {
            return;
        }

        try {
            const fullUrl =
                new URL(
                    href,
                    BASE_URL
                ).href;

            if (
                fullUrl.includes(
                    "/internships/"
                )
            ) {
                links.add(fullUrl);
            }
        } catch {
            // Ignore invalid URLs
        }
    });

    return [...links];
}

/*
====================================================
EXTRACT TITLE
====================================================
*/

function extractTitle($) {
    let title =
        $("h1")
            .first()
            .text()
            .trim();

    if (!title) {
        title =
            $(
                'meta[property="og:title"]'
            )
                .attr("content")
                ?.trim();
    }

    if (!title) {
        title =
            $("title")
                .text()
                .trim();
    }

    return cleanText(title);
}

/*
====================================================
EXTRACT ORGANIZATION
====================================================
*/

function extractOrganization($) {
    const h1 =
        $("h1").first();

    if (h1.length) {
        const parentText =
            cleanText(
                h1.parent().text()
            );

        if (
            parentText &&
            parentText.length < 500
        ) {
            const title =
                cleanText(h1.text());

            if (
                parentText !== title
            ) {
                const candidate =
                    parentText
                        .replace(
                            title,
                            ""
                        )
                        .trim();

                if (candidate) {
                    return candidate;
                }
            }
        }
    }

    const bodyText =
        cleanText(
            $("body").text()
        );

    if (!bodyText) {
        return null;
    }

    const match =
        bodyText.match(
            /(?:Organized by|Recruiter|Company)\s+(.{2,150}?)(?=\s+Application Deadline|\s+Eligibility|\s+Details)/i
        );

    if (match) {
        return cleanText(
            match[1]
        );
    }

    return null;
}

/*
====================================================
EXTRACT DESCRIPTION
====================================================
*/

function extractDescription($) {
    const description =
        $(
            'meta[property="og:description"]'
        )
            .attr("content");

    if (description) {
        return cleanText(
            description
        );
    }

    return null;
}

/*
====================================================
EXTRACT DEADLINE
====================================================
*/

function extractDeadline($) {
    const bodyText =
        cleanText(
            $("body").text()
        );

    if (!bodyText) {
        return null;
    }

    const match =
        bodyText.match(
            /Application Deadline\s+(\d{1,2}\s+[A-Za-z]{3}'?\d{2,4},?\s+\d{1,2}:\d{2}\s*(?:AM|PM)?\s*IST)/i
        );

    if (!match) {
        return null;
    }

    const parsedDate =
        new Date(
            match[1].trim()
        );

    if (
        Number.isNaN(
            parsedDate.getTime()
        )
    ) {
        return null;
    }

    return parsedDate;
}

/*
====================================================
EXTRACT LOCATION
====================================================
*/

function extractLocation($) {
    const bodyText =
        cleanText(
            $("body").text()
        );

    if (!bodyText) {
        return null;
    }

    const lowerText =
        bodyText.toLowerCase();

    if (
        lowerText.includes(
            "work from home"
        )
    ) {
        return "Work From Home";
    }

    if (
        lowerText.includes(
            "hybrid"
        )
    ) {
        return "Hybrid";
    }

    if (
        lowerText.includes(
            "in office"
        )
    ) {
        return "In Office";
    }

    const match =
        bodyText.match(
            /Job Location\(s\)\s+(.{2,150}?)(?=\s+Stipend|\s+Work Detail|\s+Perks)/i
        );

    if (match) {
        return cleanText(
            match[1]
        );
    }

    return null;
}

/*
====================================================
EXTRACT WORK TYPE
====================================================
*/

function extractWorkType($) {
    const bodyText =
        cleanText(
            $("body").text()
        );

    if (!bodyText) {
        return null;
    }

    const match =
        bodyText.match(
            /Job Type\s+(.{2,100}?)(?=\s+Job Timing|\s+Perks|\s+Certificate)/i
        );

    if (match) {
        return cleanText(
            match[1]
        );
    }

    return null;
}

/*
====================================================
EXTRACT ELIGIBILITY
====================================================
*/

function extractEligibility($) {
    const bodyText =
        cleanText(
            $("body").text()
        );

    if (!bodyText) {
        return null;
    }

    const match =
        bodyText.match(
            /Eligibility\s+(.{1,500}?)(?=\s+Perks|\s+Work Detail|\s+Skills Required|\s+About the job)/i
        );

    if (match) {
        return cleanText(
            match[1]
        );
    }

    return null;
}

/*
====================================================
EXTRACT SKILLS
====================================================
*/

function extractRequiredSkills(
    bodyText
) {
    return extractSkillsFromText(
        bodyText || ""
    );
}

/*
====================================================
FETCH INTERNSHIP DETAILS
====================================================
*/

async function fetchInternshipDetails(
    url
) {
    try {
        console.log(
            `Fetching internship: ${url}`
        );

        const html =
            await fetchPage(url);

        const $ =
            cheerio.load(html);

        const bodyText =
            cleanText(
                $("body").text()
            );

        const deadline =
            extractDeadline($);

        const rawOpportunity = {
            title:
                extractTitle($),

            organization:
                extractOrganization($) ||
                "Unknown Organization",

            type:
                "Internship",

            description:
                extractDescription($),

            requiredSkills:
                extractRequiredSkills(
                    bodyText
                ),

            eligibility:
                extractEligibility($),

            deadline,

            applicationLink:
                url,

            location:
                extractLocation($),

            teamSize:
                null,

            participationMode:
                null,

            resources:
                [],

            resourceIds:
                [],

            source:
                "Unstop",

            sourceUrl:
                url,

            status:
                deadline &&
                deadline < new Date()
                    ? "Expired"
                    : "Active",

            lastCollectedAt:
                new Date()
        };

        return normalizeOpportunity(
            rawOpportunity
        );
    } catch (error) {
        console.error(
            `Failed to extract internship: ${url}`
        );

        if (error.response) {
            console.error(
                "HTTP status:",
                error.response.status
            );
        } else {
            console.error(
                "Error:",
                error.message
            );
        }

        return null;
    }
}

/*
====================================================
UPSERT INTERNSHIP
====================================================
*/

async function upsertOpportunity(
    opportunityData
) {
    const existing =
        await Opportunity.findOne({
            source:
                opportunityData.source,

            sourceUrl:
                opportunityData.sourceUrl
        });

    if (existing) {
        await Opportunity.findByIdAndUpdate(
            existing._id,
            {
                ...opportunityData,

                lastCollectedAt:
                    new Date()
            },
            {
                new: true,
                runValidators: true
            }
        );

        return "updated";
    }

    const createdOpportunity = await Opportunity.create(
        opportunityData
    );

    await notifyVerifiedUsersOfOpportunity(createdOpportunity);

    return "created";
}

/*
====================================================
COLLECT INTERNSHIPS
====================================================
*/

async function collectInternships() {
    try {
        console.log(
            "Starting Unstop internship collector..."
        );

        const listingHtml =
            await fetchPage(
                UNSTOP_INTERNSHIPS_URL
            );

        const links =
            extractInternshipLinks(
                listingHtml
            );

        console.log(
            `Found ${links.length} internship links.`
        );

        const selectedLinks =
            links.slice(
                0,
                collectorConfig.maxOpportunities
            );

        let createdCount = 0;
        let updatedCount = 0;

        for (
            const link of selectedLinks
        ) {
            const opportunity =
                await fetchInternshipDetails(
                    link
                );

            if (!opportunity) {
                continue;
            }

            const result =
                await upsertOpportunity(
                    opportunity
                );

            if (
                result === "created"
            ) {
                createdCount++;
            }

            if (
                result === "updated"
            ) {
                updatedCount++;
            }

            await sleep(
                collectorConfig.requestDelay
            );
        }

        console.log(
            "\nInternship collection completed."
        );

        console.log(
            "Created:",
            createdCount
        );

        console.log(
            "Updated:",
            updatedCount
        );
    } catch (error) {
        console.error(
            "Internship collection failed."
        );

        console.error(
            error.message
        );
    }
}

module.exports =
    collectInternships;