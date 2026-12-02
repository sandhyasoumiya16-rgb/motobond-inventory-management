# AI Tools & Prompts Documentation

## Tools Used
- **Gemini**: Used for architecture planning, MongoDB schema modeling for roll-level tracking, atomic cutting transaction logic, sample data generation for 200+ SKUs, and responsive React + Tailwind B2B UI components.

## Prompting Strategy
1. **Requirements Breakdown**: Provided the PRD specifications (roll-level remaining length tracking, multi-vendor procurement, direct login-free Employee and Admin portals, and Motobond Industries branding) to generate clean Mongoose schemas and validation rules.
2. **Transaction Integrity**: Prompted for race-safe cutting and receipt endpoints that enforce `cutLength <= remainingLength` and automatically transition rolls to `DEPLETED` at `0m` while excluding `DAMAGED` rolls.
3. **Seed & UI Scaffolding**: Requested a 200-SKU realistic automotive adhesive tape seeder script and modular React views (`LandingPage`, `EmployeePortal`, `AdminPortal`) styled after modern B2B industrial interfaces.
