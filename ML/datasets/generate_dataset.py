from faker import Faker
import pandas as pd
import random
import os

fake = Faker("en_IN")

random.seed(42)
Faker.seed(42)

records = []

TOTAL_RECORDS = 1000

for i in range(1, TOTAL_RECORDS + 1):

    
    reassigned = random.choice([0, 1])

    days_since_revocation = (
        random.randint(1, 365) if reassigned
        else 0
    )

    old_upi_mapping = random.choice([0, 1])
    old_bank_mapping = random.choice([0, 1])

    multiple_identity_records = random.choice([0, 1])
    ownership_mismatch = random.choice([0, 1])
    unresolved_mapping = random.choice([0, 1])

    new_device = random.choice([0, 1])
    recovery_attempts = random.randint(0, 5)

    # Assign risk based on identity-conflict conditions
    if (
        reassigned == 1
        and (old_upi_mapping == 1 or old_bank_mapping == 1)
        and ownership_mismatch == 1
        and unresolved_mapping == 1
    ):
        risk_label = "High"

    elif (
        reassigned == 1
        and (old_upi_mapping == 1 or old_bank_mapping == 1)
        and (
            unresolved_mapping == 1
            or multiple_identity_records == 1
            or ownership_mismatch == 1
        )
    ):
        risk_label = "Medium"

    else:
        risk_label = "Low"

    records.append({
        "Record_ID": f"REC-{i:05d}",
        "Reassigned": reassigned,
        "Days_Since_Revocation": days_since_revocation,
        "Old_UPI_Mapping": old_upi_mapping,
        "Old_Bank_Mapping": old_bank_mapping,
        "Multiple_Identity_Records": multiple_identity_records,
        "Ownership_Mismatch": ownership_mismatch,
        "Unresolved_Mapping": unresolved_mapping,
        "New_Device": new_device,
        "Recovery_Attempts": recovery_attempts,
        "Risk_Label": risk_label
    })


# Create DataFrame
df = pd.DataFrame(records)


# Always save relative to the location of this Python file
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

output_dir = os.path.join(BASE_DIR, "datasets")
os.makedirs(output_dir, exist_ok=True)

file_path = os.path.join(
    output_dir,
    "UPI_RELINK_Identity_Conflict_Dataset.xlsx"
)


# Create data dictionary
dictionary = pd.DataFrame({
    "Column": [
        "Record_ID",
        "Reassigned",
        "Days_Since_Revocation",
        "Old_UPI_Mapping",
        "Old_Bank_Mapping",
        "Multiple_Identity_Records",
        "Ownership_Mismatch",
        "Unresolved_Mapping",
        "New_Device",
        "Recovery_Attempts",
        "Risk_Label"
    ],
    "Description": [
        "Unique synthetic record identifier",
        "Whether the mobile number was reassigned",
        "Days since the previous number was revoked",
        "Whether an old UPI mapping exists",
        "Whether an old bank mapping exists",
        "Whether multiple identity records exist",
        "Whether an ownership mismatch was detected",
        "Whether an old mapping remains unresolved",
        "Whether a new device is detected",
        "Number of recovery attempts",
        "Assigned identity-conflict risk category"
    ]
})


# Generate summary
summary = (
    df["Risk_Label"]
    .value_counts()
    .reindex(["Low", "Medium", "High"], fill_value=0)
    .reset_index()
)

summary.columns = ["Risk_Label", "Count"]

summary["Percentage"] = (
    summary["Count"] / TOTAL_RECORDS * 100
).round(2)


# Export all three sheets to Excel
with pd.ExcelWriter(file_path, engine="openpyxl") as writer:

    df.to_excel(
        writer,
        sheet_name="Identity_Conflicts",
        index=False
    )

    dictionary.to_excel(
        writer,
        sheet_name="Data_Dictionary",
        index=False
    )

    summary.to_excel(
        writer,
        sheet_name="Dataset_Summary",
        index=False
    )

    # Freeze header and enable filters
    worksheet = writer.sheets["Identity_Conflicts"]
    worksheet.freeze_panes = "A2"
    worksheet.auto_filter.ref = worksheet.dimensions

    for column in worksheet.columns:
        max_length = max(
            len(str(cell.value or "")) for cell in column
        )
        worksheet.column_dimensions[
            column[0].column_letter
        ].width = max_length + 3


print("Dataset generated successfully!")
print(f"Total records: {len(df)}")
print(f"Excel file saved at: {file_path}")
print("\nRisk distribution:")
print(summary)