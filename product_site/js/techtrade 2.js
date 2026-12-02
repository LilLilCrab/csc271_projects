/*
    Name: Benjii Costa
    Date: December 2, 2026
    Description: Shared JavaScript for TechTrade. Uses Device constructor
    objects and shared recommendation objects to organize sample device data
    and display recommendations without changing the site's visual layout.

    AI-assisted suggestion: AI helped reorganize the existing device and
    recommendation data into constructor-created objects, add object methods,
    and connect object properties to the existing DOM display. Existing
    recommendation text and page appearance were retained. See
    documentation/costa_ai_documentation.md.
*/


// ------------------------------------------------------------
// Shared page functions
// ------------------------------------------------------------

/*
    addFieldValidation(field)
    Purpose: Displays guidance when a form field gains focus and checks
    whether it is empty when the field loses focus.
    Parameters:
        field - The input or select DOM element to validate.
    Returns: Nothing.
*/
function addFieldValidation(field) {
    if (!field) {
        return;
    }

    // Create a feedback element immediately after the field.
    var feedback = document.createElement("small");
    feedback.style.display = "block";
    feedback.style.color = "red";
    feedback.setAttribute("aria-live", "polite");
    field.insertAdjacentElement("afterend", feedback);

    // Focus event: Tell users that the field cannot be left blank.
    field.addEventListener("focus", function() {
        feedback.textContent = "This field cannot be blank.";
    });

    // Blur event: Check whether the user entered or selected a value.
    field.addEventListener("blur", function() {
        if (field.value.trim() === "") {
            field.style.outline = "2px solid red";
            feedback.textContent = "Error: Please complete this field.";
        } else {
            field.style.outline = "";
            feedback.textContent = "";
        }
    });
}

/*
    initializeSharedPage()
    Purpose: Adds tooltips to sample notes, updates the footer copyright year,
    and records the number of footer navigation links on the main element.
    Parameters: None.
    Returns: Nothing.
*/
function initializeSharedPage() {
    var smallNotes = document.querySelectorAll(".small_note");
    var footerElements = document.getElementsByTagName("footer");
    var pageMain = document.querySelector("main");
    var pageLinks = document.querySelectorAll("footer nav a");

    // Add the same helpful tooltip to each sample note.
    for (var noteIndex = 0; noteIndex < smallNotes.length; noteIndex++) {
        smallNotes[noteIndex].setAttribute(
            "title",
            "Additional information about this TechTrade demonstration."
        );
    }

    // Update the final paragraph in the footer with the current year.
    var currentYear = new Date().getFullYear();
    var copyrightText = "© " + currentYear + " TechTrade. All rights reserved.";

    if (footerElements.length > 0) {
        var copyrightParagraphs = footerElements[0].getElementsByTagName("p");

        if (copyrightParagraphs.length > 1) {
            copyrightParagraphs[copyrightParagraphs.length - 1].textContent =
                copyrightText;
        }
    }

    // Store the number of navigation links as a data attribute.
    if (pageMain && pageLinks.length > 0) {
        pageMain.setAttribute("data-navigation-links", pageLinks.length);
    }
}


/*
    calculateDeviceAge(purchaseDate, currentDate)
    Purpose: Calculates the amount of time a device has been owned.
    Parameters:
        purchaseDate - Date string in YYYY-MM-DD format.
        currentDate - Date object representing today's date.
    Returns: A readable device-age string, or a future-date message.
*/
function calculateDeviceAge(purchaseDate, currentDate) {
    var purchaseTime = new Date(purchaseDate + "T00:00:00");
    var yearsOwned = currentDate.getFullYear() - purchaseTime.getFullYear();
    var monthsOwned = currentDate.getMonth() - purchaseTime.getMonth();

    // Adjust the month count when the current day is earlier in the month.
    if (currentDate.getDate() < purchaseTime.getDate()) {
        monthsOwned--;
    }

    // Convert a negative month count into the previous year.
    if (monthsOwned < 0) {
        yearsOwned--;
        monthsOwned += 12;
    }

    if (yearsOwned < 0) {
        return "Purchase date is in the future";
    }

    return yearsOwned + " years, " + monthsOwned +
        " months (calculated " + currentDate.toLocaleDateString() + ")";
}


/*
    renderList(listElementId, items)
    Purpose: Creates list items and adds them to an existing HTML list.
    Parameters:
        listElementId - ID of the ul or ol element to populate.
        items - Array of strings to display as list items.
    Returns: Nothing.
*/
function renderList(listElementId, items) {
    var targetList = document.getElementById(listElementId);

    if (!targetList) {
        return;
    }

    // Clear existing entries so repeated calls do not duplicate the list.
    targetList.textContent = "";

    for (var itemIndex = 0; itemIndex < items.length; itemIndex++) {
        var listItem = document.createElement("li");
        listItem.textContent = items[itemIndex];
        targetList.appendChild(listItem);
    }
}


// ------------------------------------------------------------
// Device and recommendation objects
// ------------------------------------------------------------

/*
    Device(name, msrp, release, support, repair, action, reason)
    Purpose: Creates a reusable object for each sample device on TechTrade.
    Properties store device information and its default recommendation.
    Methods return the recommendation action and suggested next steps.
*/
function Device(name, msrp, release, support, repair, action, reason) {
    this.name = name;
    this.msrp = msrp;
    this.release = release;
    this.support = support;
    this.repair = repair;

    // Object literal notation groups the recommendation information together.
    this.recommendation = {
        action: action,
        reason: reason
    };

    // Returns the recommendation action based on the selected condition.
    this.getRecommendationAction = function(condition) {
        if (this.name === "Google Pixel 11" && condition === "Defective") {
            return "Trade-in";
        } else if (this.name === "Samsung Galaxy Book6 Pro" &&
                   condition === "Broken") {
            return "Repair";
        } else if (this.name === "Samsung Galaxy S9" ||
                   (this.name === "iPhone 15" && condition === "Poor")) {
            return "Upgrade";
        }

        return this.recommendation.action;
    };

    // Returns the next-step list associated with a recommendation action.
    this.getRecommendationSteps = function(action) {
        return recommendationGuidance.nextSteps[action] ||
            recommendationGuidance.nextSteps.Sell;
    };
}


// Object literal notation: shared recommendation guidance for all devices.
var recommendationGuidance = {
    considerations: [
        "Compare the estimated repair cost with the cost of replacing the device.",
        "Check the device's remaining software-support period.",
        "Review warranty coverage and trade-in eligibility before spending money."
    ],

    nextSteps: {
        "Trade-in": [
            "Confirm whether the defect is covered by the manufacturer's warranty.",
            "Back up personal data before sending the device for service.",
            "Contact the seller or manufacturer to request warranty assistance."
        ],
        "Repair": [
            "Request a diagnosis to confirm the cause of the problem.",
            "Compare the repair estimate with the device's replacement cost.",
            "Back up important data before handing over the device."
        ],
        "Upgrade": [
            "Compare current devices that meet your needs and budget.",
            "Check available trade-in offers for your current device.",
            "Back up and transfer your data before upgrading."
        ],
        "Sell": [
            "Review the device's current resale value.",
            "Compare selling privately with available trade-in offers.",
            "Remove personal data before transferring ownership."
        ]
    }
};


// Constructor notation: create separate Device instances with their own values.
var deviceCatalog = {
    "iPhone 15": new Device(
        "iPhone 15",
        "$799 starting MSRP",
        "September 2023",
        "Estimated September 2028 using the requested 5-year Apple assumption; verify current support status",
        "About $200-$400 for a major out-of-warranty repair (illustrative estimate)",
        "Upgrade",
        "The device is in poor condition and is approaching the assumed support-life threshold. TechTrade recommends trading it in toward a newer phone rather than spending heavily on repairs."
    ),

    "Samsung Galaxy Watch 7": new Device(
        "Samsung Galaxy Watch 7",
        "$299.99 starting MSRP",
        "July 2024",
        "Estimated July 2031 using the requested 7-year Samsung assumption",
        "About $100-$180 for a common screen or component repair (illustrative estimate)",
        "Upgrade",
        "The watch is used and has been owned for over a year. A trade-in toward a newer wearable may be more worthwhile than investing in repairs as the device ages."
    ),

    "MacBook Pro 2021": new Device(
        "MacBook Pro 2021",
        "$1,999 starting MSRP for 14-inch; $2,499 for 16-inch",
        "October 2021",
        "Estimated October 2026 using the requested 5-year Apple assumption; actual support varies by model",
        "About $250-$700 for a major out-of-warranty repair (illustrative estimate)",
        "Sell",
        "The MacBook is in excellent condition and remains useful. Selling it while it is still in good shape could help fund a newer MacBook instead of waiting until its resale value declines."
    ),

    "Samsung Galaxy S9": new Device(
        "Samsung Galaxy S9",
        "$719.99 starting MSRP",
        "March 2018",
        "Software support ended in 2022; Samsung's stated support duration varied by product generation",
        "About $150-$300 for a screen or battery-related repair (illustrative estimate)",
        "Upgrade",
        "The Galaxy S9 is beyond its software-support period and is several generations old. Upgrading to a current phone is the safer long-term choice than spending more on this device."
    ),

    "Google Pixel 11": new Device(
        "Google Pixel 11",
        "$899 starting MSRP",
        "August 2026",
        "Google advertises 7 years of updates for the Pixel 11 family; warranty coverage depends on purchase and defect details",
        "Warranty replacement assumed at $0 if the defect is covered; otherwise a repair estimate is required",
        "Trade-in",
        "This sample device is marked defective and was purchased recently. The recommendation is to contact the seller or Google for warranty service or replacement, assuming the defect is covered and the warranty terms apply."
    ),

    "Samsung Galaxy Book6 Pro": new Device(
        "Samsung Galaxy Book6 Pro",
        "$1,599.99 starting MSRP",
        "March 2026 US availability",
        "Estimated March 2033 using the requested 7-year Samsung assumption; PC support lifecycle can vary",
        "About $50-$150 for a trackpad repair if it is a simple part/cable issue (illustrative estimate)",
        "Repair",
        "The laptop is relatively new and the reported trackpad issue may be a limited repair. Repairing it is likely more economical than replacing the whole computer, especially if the fault is isolated."
    )
};


// Dot notation and bracket notation examples:
// deviceCatalog is an object; each named property contains a Device instance.
// Example: deviceCatalog["iPhone 15"].name and .recommendation.action.


// ------------------------------------------------------------
// Guided Search page
// ------------------------------------------------------------

/*
    initializeGuidedSearch()
    Purpose: Preselects a device passed from the text-search page and handles
    submission of the guided-search form.
    Parameters: None.
    Returns: Nothing.
*/
function initializeGuidedSearch() {
    var guidedForm = document.getElementById("guided-search-form");

    if (!guidedForm) {
        return;
    }

    // Add focus and blur validation to each guided-search field.
    addFieldValidation(document.getElementById("device_model"));
    addFieldValidation(document.getElementById("date_purchased"));
    addFieldValidation(document.getElementById("physical_condition"));

    var searchParameters = new URLSearchParams(window.location.search);
    var selectedDevice = searchParameters.get("device");

    if (selectedDevice) {
        var deviceOptions = document.getElementById("device_model").options;

        for (var optionIndex = 0; optionIndex < deviceOptions.length; optionIndex++) {
            if (deviceOptions[optionIndex].value.toLowerCase() ===
                selectedDevice.toLowerCase()) {
                document.getElementById("device_model").selectedIndex = optionIndex;
                break;
            }
        }
    }

    guidedForm.addEventListener("submit", function(event) {
        event.preventDefault();

        var device = document.getElementById("device_model").value;
        var purchaseDate = document.getElementById("date_purchased").value;
        var condition = document.getElementById("physical_condition").value;

        if (device === "Google Pixel 11" && condition !== "Defective") {
            document.getElementById("guided-error").textContent =
                "For this sample case, select Defective to see the warranty replacement recommendation.";
            return;
        }

        window.location.href = "techtrade_recommendation.html?device=" +
            encodeURIComponent(device) +
            "&purchase_date=" + encodeURIComponent(purchaseDate) +
            "&condition=" + encodeURIComponent(condition);
    });
}


// ------------------------------------------------------------
// Recommendation page
// ------------------------------------------------------------

/*
    displayRecommendation()
    Purpose: Reads the selected device details, applies the recommendation
    decision tree, and fills the recommendation page and its guidance lists.
    Parameters: None.
    Returns: Nothing.
*/
function displayRecommendation() {
    if (!document.getElementById("recommendation-results")) {
        return;
    }

    var searchParameters = new URLSearchParams(window.location.search);
    var device = searchParameters.get("device") || "iPhone 15";
    var purchaseDate = searchParameters.get("purchase_date") || "2024-10-11";
    var condition = searchParameters.get("condition") || "Poor";

    // Retrieve the selected Device object from the catalog using bracket notation.
    var selectedDevice = deviceCatalog[device];

    // Use the iPhone 15 sample if an unsupported device is passed in the URL.
    if (!selectedDevice) {
        device = "iPhone 15";
        selectedDevice = deviceCatalog[device];
    }

    // Call the object's method to determine the recommendation action.
    var recommendationAction =
        selectedDevice.getRecommendationAction(condition);

    // Display the selected device and recommendation details.
    document.getElementById("recommendation-device").textContent = selectedDevice.name;
    document.getElementById("recommendation-action").textContent =
        recommendationAction;
    document.getElementById("result-condition").textContent = condition;
    document.getElementById("result-purchase-date").textContent = purchaseDate;
    document.getElementById("result-age").textContent =
        calculateDeviceAge(purchaseDate, new Date());

    document.getElementById("result-msrp").textContent = selectedDevice.msrp;
    document.getElementById("result-release").textContent = selectedDevice.release;
    document.getElementById("result-support").textContent = selectedDevice.support;
    document.getElementById("result-repair").textContent = selectedDevice.repair;
    document.getElementById("recommendation-reason").textContent =
        selectedDevice.recommendation.reason;

    // Read the shared recommendation object and call the Device method.
    renderList("recommendation-considerations",
        recommendationGuidance.considerations);
    renderList("recommendation-next-steps",
        selectedDevice.getRecommendationSteps(recommendationAction));

    // Keep the original introductory message and emphasized site name.
    var recommendationIntro = document.getElementById("recommendation-intro");

    if (recommendationIntro) {
        recommendationIntro.innerHTML =
            "Based on the details provided, <strong>TechTrade</strong> recommends:";
    }
}


// ------------------------------------------------------------
// Home / Text Search page
// ------------------------------------------------------------

/*
    initializeTextSearch()
    Purpose: Validates the text-search input against the six sample devices
    and sends supported devices to the guided-search page.
    Parameters: None.
    Returns: Nothing.
*/
function initializeTextSearch() {
    var quoteForm = document.getElementById("quote-search");

    if (!quoteForm) {
        return;
    }

    // Add focus and blur validation to the text-search input.
    addFieldValidation(document.getElementById("device"));

    quoteForm.addEventListener("submit", function(event) {
        event.preventDefault();

        var device = document.getElementById("device").value.trim().toLowerCase();
        // Build the accepted search names from the Device object catalog.
        var sampleDevices = Object.keys(deviceCatalog).map(function(deviceName) {
            return deviceName.toLowerCase();
        });

        if (sampleDevices.indexOf(device) === -1) {
            document.getElementById("search-error").textContent =
                "Sorry, this demo only supports the six sample devices listed below.";
        } else {
            window.location.href =
                "techtrade_guided_search.html?device=" + encodeURIComponent(device);
        }
    });
}


// ------------------------------------------------------------
// Initialize the functions used by the current page.
// ------------------------------------------------------------

// Basic function call: shared elements are initialized on every TechTrade page.
initializeSharedPage();

// Each page-specific function checks whether its required form or section exists.
initializeTextSearch();
initializeGuidedSearch();
displayRecommendation();
