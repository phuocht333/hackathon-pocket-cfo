# Opik Observability Integration

This module provides observability and tracing for agent functions using Opik.

**⚠️ IMPORTANT: Opik is MANDATORY for this application.**
The application will fail to start if Opik is not properly configured.

## Current Implementation

The current implementation uses a **placeholder/development mode** that:
- Logs traces to console in development
- Provides the same API interface as the real Opik SDK
- **Requires** OPIK_API_KEY and OPIK_WORKSPACE to be set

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

**Opik is MANDATORY** - Set these environment variables (required):

```env
OPIK_API_KEY=your_api_key_here
OPIK_WORKSPACE=your_workspace_name
OPIK_PROJECT_NAME=pocket-cfo
```

**The application will fail to start if Opik is not configured.**

## Features

- **Automatic Tracing**: All agent functions are traced automatically
- **Error Tracking**: Failures are captured with full context
- **Performance Monitoring**: Execution times are tracked
- **Metadata Capture**: Input/output data is logged (sanitized)
- **Mandatory**: Application requires Opik to be configured
