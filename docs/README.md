# Email Organization System

This directory contains documentation for the comprehensive email organization system.

## Quick Start

1. **Setup**: Run scripts in `setup/` to create hierarchical labels
2. **Organization**: Use scripts in `scripts/` to organize emails
3. **Analysis**: Use scripts in `analysis/` to review and monitor
4. **Filtering**: Deploy sieve rules from `sieve/` to FastMail

## Directory Structure

- `scripts/` - Main organization and utility scripts
- `analysis/` - Email analysis and reporting scripts  
- `setup/` - Initial setup and configuration scripts
- `sieve/` - FastMail Sieve filtering rules
- `src/` - Core library and client code
- `docs/` - Documentation and guides

## Key Features

- **Hierarchical Organization**: 5 main categories with subcategories
- **Auto-purge Settings**: Automatic cleanup of old newsletters/promotions
- **Comprehensive Spam Detection**: Multi-year threat intelligence
- **Conversation-based Logic**: Preserves actionable emails
- **100% Organization**: Processes all 8,000+ emails

## Maintenance

- Run `analysis/check-todays-emails.js` daily to monitor new emails
- Use `scripts/organize-todays-inbox.js` for daily inbox management
- Review spam folder monthly with `analysis/comprehensive-spam-review.js`
