/**
 * Objective 1: Mobile Number Reassignment Detection
 * Works with the existing Firebase mobileNumbers node.
 */

function toBoolean(value) {
    if (value === true || value === 1) return true;
    if (value === false || value === 0 || value == null) return false;

    if (typeof value === "string") {
        const normalized = value.trim().toLowerCase();

        if (["true", "yes", "1"].includes(normalized)) return true;
        if (["false", "fasle", "no", "0", ""].includes(normalized)) {
            return false;
        }
    }

    return false;
}

function detectReassignment(record = {}) {
    const currentOwnerId = record.currentOwnerId || null;
    const previousOwnerId = record.previousOwnerId || null;

    const reassigned = toBoolean(record.reassigned);

    const oldUPIMapping = toBoolean(record.oldUPIMapping);
    const previousUPIMapping = toBoolean(record.previousUPIMapping);
    const unresolvedMapping = toBoolean(record.unresolvedMapping);

    const oldBankMapping = toBoolean(record.oldBankMapping);
    const ownershipMismatch = toBoolean(record.ownershipMismatch);
    const multipleIdentityRecords = toBoolean(
        record.multipleIdentityRecords ??
        record.MultipleIdentityRecords
    );

    const previousUPIStillLinked =
        oldUPIMapping ||
        previousUPIMapping ||
        unresolvedMapping;

    const ownerIdsAreSame =
        currentOwnerId &&
        previousOwnerId &&
        currentOwnerId === previousOwnerId;

    const dataQualityWarnings = [];

    if (ownershipMismatch && ownerIdsAreSame) {
        dataQualityWarnings.push(
            "Ownership mismatch is true, but previous and current owner IDs are identical."
        );
    }

    if (!reassigned && currentOwnerId && previousOwnerId &&
        currentOwnerId !== previousOwnerId) {
        dataQualityWarnings.push(
            "Owner IDs differ, but the reassigned field is false. Verify ownership history."
        );
    }

    if (
        typeof record.MultipleIdentityRecords === "string" &&
        record.MultipleIdentityRecords.toLowerCase() === "fasle"
    ) {
        dataQualityWarnings.push(
            "MultipleIdentityRecords contains the spelling error 'fasle'."
        );
    }

    const verificationRequired =
        reassigned ||
        previousUPIStillLinked ||
        oldBankMapping ||
        ownershipMismatch ||
        multipleIdentityRecords;

    const reasons = [];

    if (reassigned) {
        reasons.push("Mobile number is marked as reassigned.");
    }

    if (previousUPIStillLinked) {
        reasons.push("Previous UPI mapping may still be associated.");
    }

    if (oldBankMapping) {
        reasons.push("Previous bank mapping exists.");
    }

    if (ownershipMismatch) {
        reasons.push("Ownership mismatch indicator is present.");
    }

    if (multipleIdentityRecords) {
        reasons.push("Multiple identity records are indicated.");
    }

    return {
        reassigned,
        possibleOwnershipChange: reassigned,
        previousUPIStillLinked,
        oldBankMapping,
        ownershipMismatch,
        multipleIdentityRecords,
        verificationRequired,
        status: verificationRequired ? "REVIEW_REQUIRED" : "NO_FLAG",
        currentOwnerId,
        previousOwnerId,
        reasons,
        dataQualityWarnings
    };
}

module.exports = {
    detectReassignment
};