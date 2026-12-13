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

const UNSTOP_HACKATHONS_URL =
    "https://api.unstop.com/hackathons/";

const BASE_URL =
    "https://api.unstop.com";

function sleep(ms) {
    return new Promise(resolve => {
        setTimeout(resolve, ms);
    });
}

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

function cleanText(text) {
    if (!text) {
        return null;
    }

    return text
        .replace(/\s+/g, " ")
        .trim();
}

function extractHackathonLinks(html) {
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
                fullUrl.startsWith(
                    "https://api.unstop.com/hackathons/"
                ) &&
                fullUrl !==
                    UNSTOP_HACKATHONS_URL
            ) {
                links.add(fullUrl);
            }
        } catch {
            // Ignore invalid URLs
        }
    });

    return [...links];
}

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

function extractDescription($) {
    const description =
        $(
            'meta[property="og:description"]'
        )
            .attr("content");

    if (description) {
        return cleanText(description);
    }

    return null;
}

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
            /Registration Deadline\s+(\d{1,2}\s+[A-Za-z]{3}'?\d{2,4},?\s+\d{1,2}:\d{2}\s*(?:AM|PM)?\s*IST)/i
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

function extractTeamSize($) {
    const bodyText =
        cleanText(
            $("body").text()
        );

    if (!bodyText) {
        return null;
    }

    const match =
        bodyText.match(
            /Team Size\s+(.{1,80}?)(?=\s+Eligibility|\s+Refer & Win|\s+Stages and Timelines)/i
        );

    if (!match) {
        return null;
    }

    return cleanText(
        match[1]
    );
}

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
            /Eligibility\s+(.{1,500}?)(?=\s+Refer & Win|\s+Stages and Timelines|\s+All that you need to know)/i
        );

    if (!match) {
        return null;
    }

    return cleanText(
        match[1]
    );
}

function extractParticipationMode(
    teamSize,
    bodyText
) {
    if (!bodyText) {
        return null;
    }

    const text =
        bodyText.toLowerCase();

    if (
        text.includes(
            "individual participation"
        )
    ) {
        return "Individual";
    }

    if (
        text.includes(
            "team participation"
        )
    ) {
        return "Team";
    }

    if (teamSize) {
        const lowerTeam =
            teamSize.toLowerCase();

        if (
            lowerTeam.includes(
                "individual"
            )
        ) {
            return "Individual";
        }

        if (
            lowerTeam.includes(
                "member"
            )
        ) {
            return "Team";
        }
    }

    return null;
}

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
        lowerText.includes("online")
    ) {
        return "Online";
    }

    if (
        lowerText.includes("offline")
    ) {
        return "Offline";
    }

    if (
        lowerText.includes("hybrid")
    ) {
        return "Hybrid";
    }

    return null;
}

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

    return null;
}

async function fetchHackathonDetails(url) {
    try {
        console.log(
            `Fetching: ${url}`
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
                "Hackathon",

            description:
                extractDescription($),

            requiredSkills:
                extractSkillsFromText(
                    bodyText || ""
                ),

            eligibility:
                extractEligibility($),

            deadline,

            applicationLink:
                url,

            location:
                extractLocation($),

            teamSize:
                extractTeamSize($),

            participationMode:
                extractParticipationMode(
                    extractTeamSize($),
                    bodyText
                ),

            resources: [],

            resourceIds: [],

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
            `Failed to extract: ${url}`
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

function getListingPageUrl(
    pageNumber
) {
    if (pageNumber === 1) {
        return UNSTOP_HACKATHONS_URL;
    }

    return `${UNSTOP_HACKATHONS_URL}?page=${pageNumber}`;
}

async function collectHackathonLinks() {
    const allLinks = new Set();

    for (
        let page = 1;
        page <= collectorConfig.maxPages;
        page++
    ) {
        const url =
            getListingPageUrl(
                page
            );

        console.log(
            `Fetching listing page ${page}: ${url}`
        );

        try {
            const html =
                await fetchPage(url);

            const links =
                extractHackathonLinks(
                    html
                );

            for (const link of links) {
                allLinks.add(link);

                if (
                    allLinks.size >=
                    collectorConfig.maxOpportunities
                ) {
                    break;
                }
            }

            if (
                allLinks.size >=
                collectorConfig.maxOpportunities
            ) {
                break;
            }
        } catch (error) {
            console.error(
                `Failed to fetch listing page ${page}:`,
                error.message
            );
        }

        await sleep(
            collectorConfig.requestDelay
        );
    }

    return [...allLinks].slice(
        0,
        collectorConfig.maxOpportunities
    );
}

async function collectHackathons() {
    try {
        console.log(
            "Starting Unstop hackathon collector..."
        );

        const links =
            await collectHackathonLinks();

        let createdCount = 0;
        let updatedCount = 0;

        for (
            const link of links
        ) {
            const opportunity =
                await fetchHackathonDetails(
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
            "Hackathon collection completed."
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
            "Hackathon collection failed:",
            error.message
        );
    }
}

module.exports =
    collectHackathons;