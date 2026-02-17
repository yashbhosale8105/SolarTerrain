import pandas as pd
import os

# Test loading the datasets
csv_path = 'dataset/solar_suitability_dataset.csv'
additions_path = 'dataset/solar_suitability_dataset_additions.csv'

print("Loading main dataset...")
df = pd.read_csv(csv_path)
print(f"Main dataset: {len(df)} rows")

print("Loading additions...")
additions_df = pd.read_csv(additions_path)
print(f"Additions: {len(additions_df)} rows")

print("Combining...")
combined = pd.concat([df, additions_df], ignore_index=True)
print(f"Combined: {len(combined)} rows")

print("Checking Goa...")
goa = combined[combined['State'].str.lower() == 'goa']
print(f"Goa cities: {goa['City'].tolist()}")

print("Testing filter...")
filtered = combined[(combined['State'].str.lower() == 'goa') & (combined['City'].str.lower() == 'vasco da gama')]
print(f"Vasco da Gama found: {not filtered.empty}")
if not filtered.empty:
    print("Row:", filtered.iloc[0].to_dict())
