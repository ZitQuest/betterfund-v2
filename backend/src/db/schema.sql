-- BetterFund V2 Gas Pool Sponsorship Database Schema

CREATE TABLE IF NOT EXISTS gas_pool_balance (
    id SERIAL PRIMARY KEY,
    balance_wei TEXT NOT NULL,
    balance_xtz NUMERIC(20, 8) NOT NULL,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS transactions (
    id SERIAL PRIMARY KEY,
    tx_hash TEXT UNIQUE NOT NULL,
    tx_type TEXT NOT NULL CHECK (tx_type IN ('CREATE_CAMPAIGN', 'CONTRIBUTE', 'APPROVE_REQUEST', 'FINALIZE_REQUEST')),
    from_address TEXT NOT NULL,
    to_address TEXT NOT NULL,
    gas_used TEXT,
    gas_price TEXT,
    gas_cost_wei TEXT,
    gas_cost_xtz NUMERIC(20, 8),
    campaign_address TEXT,
    creator_address TEXT,
    sponsored BOOLEAN DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'failed')),
    block_number BIGINT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    confirmed_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE IF NOT EXISTS campaigns (
    id SERIAL PRIMARY KEY,
    campaign_address TEXT UNIQUE NOT NULL,
    creator_address TEXT NOT NULL,
    name TEXT NOT NULL,
    category TEXT,
    sponsored BOOLEAN DEFAULT FALSE,
    gas_cost_xtz NUMERIC(20, 8),
    contribution_received BOOLEAN DEFAULT FALSE,
    contribution_deadline TIMESTAMP WITH TIME ZONE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'deadline_warning', 'deadline_passed', 'funded', 'expired')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS alerts (
    id SERIAL PRIMARY KEY,
    alert_type TEXT NOT NULL CHECK (alert_type IN ('low_balance', 'critical_balance', 'sponsorship_created', 'deadline_warning', 'deadline_passed', 'refill_needed', 'error')),
    severity TEXT NOT NULL DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'critical')),
    message TEXT NOT NULL,
    data JSONB,
    sent_discord BOOLEAN DEFAULT FALSE,
    sent_email BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS daily_analytics (
    id SERIAL PRIMARY KEY,
    date DATE UNIQUE NOT NULL,
    campaigns_created INTEGER DEFAULT 0,
    sponsored_campaigns INTEGER DEFAULT 0,
    total_gas_spent_xtz NUMERIC(20, 8) DEFAULT 0,
    total_transactions INTEGER DEFAULT 0,
    avg_gas_per_campaign_xtz NUMERIC(20, 8) DEFAULT 0,
    pool_balance_start_xtz NUMERIC(20, 8),
    pool_balance_end_xtz NUMERIC(20, 8),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_transactions_campaign ON transactions(campaign_address);
CREATE INDEX IF NOT EXISTS idx_transactions_creator ON transactions(creator_address);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(tx_type);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status);
CREATE INDEX IF NOT EXISTS idx_campaigns_creator ON campaigns(creator_address);
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON campaigns(status);
CREATE INDEX IF NOT EXISTS idx_alerts_type ON alerts(alert_type);
CREATE INDEX IF NOT EXISTS idx_daily_analytics_date ON daily_analytics(date);
