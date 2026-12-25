
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_excel(
    "datasets/UPI_RELINK_Identity_Conflict_Dataset.xlsx"
)

# 1. Risk distribution
print("\nRisk Label Distribution:")
print(df["Risk_Label"].value_counts())

print("\nRisk Label Percentage:")
print(df["Risk_Label"].value_counts(normalize=True) * 100)

# 2. Duplicate records
print("\nDuplicate Rows:")
print(df.duplicated().sum())

# 3. Numerical statistics
print("\nNumerical Statistics:")
print(df.describe())

# 4. Risk distribution chart
df["Risk_Label"].value_counts().plot(
    kind="bar",
    title="UPI-ReLink Risk Distribution"
)

plt.xlabel("Risk Category")
plt.ylabel("Number of Records")
plt.tight_layout()
plt.show()
