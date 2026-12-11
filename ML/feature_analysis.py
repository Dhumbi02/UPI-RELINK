
import pandas as pd

df = pd.read_excel(
    "datasets/UPI_RELINK_Identity_Conflict_Dataset.xlsx"
)

# Remove identifier
df = df.drop(columns=["Record_ID"])

# Compare feature averages across risk categories
print("\nFeature Analysis by Risk Label:")
print(df.groupby("Risk_Label").mean(numeric_only=True).T)

# Examine important binary features
features = [
    "Reassigned",
    "Old_UPI_Mapping",
    "Old_Bank_Mapping",
    "Multiple_Identity_Records",
    "Ownership_Mismatch",
    "Unresolved_Mapping",
    "New_Device"
]

for feature in features:
    print(f"\n{feature} vs Risk_Label")
    print(pd.crosstab(df[feature], df["Risk_Label"]))
