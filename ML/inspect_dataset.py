import pandas as pd

df = pd.read_excel("datasets/UPI_RELINK_Identity_Conflict_Dataset.xlsx")

print("Dataset Shape:", df.shape)

print("\nColumns:")
print(df.columns.tolist())

print("\nFirst 5 Rows:")
print(df.head())

print("\nDataset Info:")
df.info()

print("\nMissing Values:")
print(df.isnull().sum())
