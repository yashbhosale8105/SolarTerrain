import sys
import os
sys.path.append(os.path.dirname(__file__))

from database_updated import Database

def seed_subsidies():
    db = Database()

    # Sample subsidies data - reduced to 4 key subsidies
    subsidies = [
        {
            'name': 'PM-KUSUM Scheme',
            'description': 'Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyan',
            'amount': 'Up to 90% subsidy for solar pumps',
            'eligibility': 'Farmers and agricultural workers',
            'category': 'Agricultural',
            'states': ['All States']
        },
        {
            'name': 'MNRE Rooftop Solar Subsidy',
            'description': 'Ministry of New and Renewable Energy rooftop solar program',
            'amount': 'Up to 40% subsidy for residential systems',
            'eligibility': 'Homeowners with grid connection',
            'category': 'Residential',
            'states': ['All States']
        },
        {
            'name': 'State Solar Policy Subsidy',
            'description': 'State-specific solar installation incentives',
            'amount': 'Varies by state (10-30% additional)',
            'eligibility': 'All consumers',
            'category': 'General',
            'states': ['All States']
        },
        {
            'name': 'Maharashtra Solar Initiative',
            'description': 'Maharashtra state solar energy policy',
            'amount': 'Up to 25% subsidy for agricultural solar',
            'eligibility': 'Farmers in Maharashtra',
            'category': 'Agricultural',
            'states': ['Maharashtra']
        }
    ]

    for subsidy in subsidies:
        # Create the subsidy
        subsidy_id = db.create_subsidy(
            subsidy['name'],
            subsidy['description'],
            subsidy['amount'],
            subsidy['eligibility'],
            subsidy['category']
        )

        # Add to states
        for state in subsidy['states']:
            db.add_subsidy_to_state(subsidy_id, state)

    print(f"Successfully seeded {len(subsidies)} subsidies into the database.")

if __name__ == "__main__":
    seed_subsidies()
