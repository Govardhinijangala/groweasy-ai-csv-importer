# Sample CSV Files

Use these to test the AI CSV Importer.

| File | Records | Tests |
|---|---|---|
| `real_estate_leads.csv` | 10 | Normal real estate leads with Indian data, some missing fields |
| `mixed_columns.csv` | 10 | International leads, non-standard column names, various country codes |
| `messy_data.csv` | 10 | Multiple emails per row, multiple phones, messy names, missing fields |
| `minimal_data.csv` | 10 | Only name + phone — no email, tests skip logic vs mapping logic |

## What to expect

### real_estate_leads.csv
- AI maps `full_name` → `name`, `email_address` → `email`, `company_name` → `company`, etc.
- Row with no email/phone (Vikram Singh has phone → should be imported)
- Meena Nair has no phone but has email → should be imported

### mixed_columns.csv
- Columns like `Contact Email`, `Mobile Number`, `Dial Code`, `Nation` get mapped correctly
- Tests international country codes (US=1, HK=852, UK=44, etc.)

### messy_data.csv
- Suresh Babu has 2 emails → first used, second appended to `crm_note`
- Geeta Pillai has 3 phones → first used, rest in `crm_note`
- Bunty Sharma has no email but has phone → should be imported
- Lakshmi Iyer has no phone → should be imported (has email)
- Row 6 has no name → AI should leave name blank

### minimal_data.csv
- Only name and phone, no email
- All rows have phone → all should be imported (not skipped)
- AI should leave most CRM fields blank
