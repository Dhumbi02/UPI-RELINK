/**
 * Objective 2: Identity Conflict Detection
 */

// Convert different Firebase values into true/false
function toBoolean(value) {
    if (value === true || value === 1) return true;

    if (typeof value === "string") {
        return ["true", "yes", "1"].includes(
            value.trim().toLowerCase()
        );
    }

    return false;
}

// Read fields that may have different capitalizations
function getField(record, ...names) {
    for (const name of names) {
        if (record[name] !== undefined) {
            return record[name];
        }
    }
    return undefined;
}

function detectIdentityConflict(record = {}) {

    const currentOwnerId = getField(
        record, "currentOwnerId", "CurrentOwnerId"
    );

    const previousOwnerId = getField(
        record, "previousOwnerId", "PreviousOwnerId"
    );

    const multipleIdentityRecords = toBoolean(
        getField(record, "multipleIdentityRecords", "MultipleIdentityRecords")
    );

    const ownershipMismatch = toBoolean(
        getField(record, "ownershipMismatch", "OwnershipMismatch")
    );

    const unresolvedMapping = toBoolean(
        getField(record, "unresolvedMapping", "UnresolvedMapping")
    );

    const reassigned = toBoolean(
        getField(record, "reassigned", "Reassigned")
    );

    const oldUPIMapping = toBoolean(
        getField(record, "oldUPIMapping", "OldUPIMapping")
    );

    const oldBankMapping = toBoolean(
        getField(record, "oldBankMapping", "OldBankMapping")
    );

    const reasons = [];

    if (multipleIdentityRecords) {
        reasons.push("Multiple identity records found.");
    }

    if (ownershipMismatch) {
        reasons.push("Ownership mismatch detected.");
    }

    if (unresolvedMapping) {
        reasons.push("Previous identity mapping is unresolved.");
    }

    if (
        currentOwnerId &&
        previousOwnerId &&
        currentOwnerId !== previousOwnerId
    ) {
        reasons.push("Current and previous owner IDs are different.");
    }

    if (reassigned && (oldUPIMapping || oldBankMapping)) {
        reasons.push("Previous owner's UPI or bank mapping may still exist after reassignment.");
    }

    const conflictDetected = reasons.length > 0;

    return {
        conflictDetected,
        status: conflictDetected ? "CONFLICT_DETECTED" : "NO_CONFLICT",
        currentOwnerId: currentOwnerId || null,
        previousOwnerId: previousOwnerId || null,
        reasons
    };
}

module.exports = {
    detectIdentityConflict
};