# Opik Observability Integration

This module provides observability and tracing for agent functions using Opik.

## Current Implementation

The current implementation uses a **placeholder/development mode** that:
- Logs traces to console in development
- Provides the same API interface as the real Opik SDK
- Gracefully degrades if Opik is not configured

## Installing the Real Opik SDK

When the official Opik TypeScript SDK is available, update `src/lib/observability/opik.ts`:

1. **Install the Opik SDK** (when available):
   ```bash
   npm install @opik/sdk
   # or
   npm install opik
   ```

2. **Update the initialization** in `opik.ts`:
   ```typescript
   import { Opik } from '@opik/sdk';
   
   // Replace the placeholder initialization with:
   opikClient = new Opik({
     apiKey: settings.opikApiKey,
     workspace: settings.opikWorkspace,
     project: settings.opikProjectName,
   });
   ```

3. **Use the real SDK methods** instead of the placeholder functions.

## Usage

Opik tracing is automatically applied to:
- ✅ `BaseAgent.run()` - All agent executions
- ✅ `AuditorAgent` - Bill extraction
- ✅ `AnalystAgent` - Spending analysis  
- ✅ `AdvisorAgent` - Chat interactions
- ✅ `BillService.processBill()` - Bill processing
- ✅ `BillService.analyzeSpending()` - Analysis generation
- ✅ `ChatService.chat()` - Chat interactions

## Configuration

Set these environment variables:

```env
OPIK_API_KEY=your_api_key_here
OPIK_WORKSPACE=your_workspace_name
OPIK_PROJECT_NAME=pocket-cfo
```

If Opik is not configured, the application works normally without tracing.

## Features

- **Automatic Tracing**: All agent functions are traced automatically
- **Error Tracking**: Failures are captured with full context
- **Performance Monitoring**: Execution times are tracked
- **Metadata Capture**: Input/output data is logged (sanitized)
- **Graceful Degradation**: Works without Opik configured
