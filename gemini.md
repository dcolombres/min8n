# Gemini Integration: min8n

## Selected Models
User can switch between Gemini models using:
- CLI: `/models`
- Web: Model selector dropdown

The default model is `gemini-2.0-flash-lite` for optimal speed and quota management.

## System Instruction (Strict Mode)
The model is instructed to generate a valid n8n v1 workflow JSON.

### Key Rules:
1. **JSON Only:** No markdown blocks.
2. **Standard Structure:** Must include `name`, `nodes`, `connections`, and `settings`.
3. **No ID:** Let n8n generate the workflow ID.
4. **Node Format:** Each node requires `parameters`, `type`, `typeVersion`, `position`, and `name`.

## Quota Handling
`getQuotaStatus()` in `src/workflowCreator.ts` tests the current model and extracts retry information in case of 429 errors.
- Displays remaining time in seconds and minutes.
- Verified in both CLI and Web interfaces.
