import pandas as pd

# Load datasets
df = pd.read_csv('dataset/solar_suitability_dataset.csv')
df2 = pd.read_csv('dataset/solar_suitability_dataset_additions.csv')
df_combined = pd.concat([df, df2], ignore_index=True)

# Check for Goa
goa = df_combined[df_combined['State'].str.lower() == 'goa']
print('Goa cities:', goa['City'].tolist() if not goa.empty else 'None')

# Check specific cities
for city in ['Vasco da Gama', 'Mapusa']:
    city_data = df_combined[(df_combined['State'].str.lower() == 'goa') & (df_combined['City'].str.lower() == city.lower())]
    print(f'{city}: {"Found" if not city_data.empty else "Not found"}')
