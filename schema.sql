-- Create custom types for enum values
CREATE TYPE user_role AS ENUM ('admin', 'staff', 'viewer');
CREATE TYPE movement_type AS ENUM ('pull-out', 'incoming');
CREATE TYPE item_status AS ENUM ('moving', 'slow-moving', 'non-moving', 'critical');

-- Create users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create inventory_items table
CREATE TABLE inventory_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    beginning_inventory_box INTEGER NOT NULL DEFAULT 0,
    beginning_inventory_pcs INTEGER NOT NULL DEFAULT 0,
    pull_out_box INTEGER NOT NULL DEFAULT 0,
    pull_out_pcs INTEGER NOT NULL DEFAULT 0,
    incoming_box INTEGER NOT NULL DEFAULT 0,
    incoming_pcs INTEGER NOT NULL DEFAULT 0,
    balance_box INTEGER NOT NULL DEFAULT 0,
    balance_pcs INTEGER NOT NULL DEFAULT 0,
    threshold INTEGER NOT NULL,
    average_usage DECIMAL(10,2) NOT NULL DEFAULT 0,
    estimated_days_remaining INTEGER,
    status item_status NOT NULL,
    last_movement_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create movements table
CREATE TABLE movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_id UUID NOT NULL REFERENCES inventory_items(id) ON DELETE CASCADE,
    type movement_type NOT NULL,
    box INTEGER NOT NULL DEFAULT 0,
    pcs INTEGER NOT NULL DEFAULT 0,
    date TIMESTAMP WITH TIME ZONE NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    CONSTRAINT positive_box CHECK (box >= 0),
    CONSTRAINT positive_pcs CHECK (pcs >= 0)
);

-- Create indexes for better query performance
CREATE INDEX idx_inventory_items_category ON inventory_items(category);
CREATE INDEX idx_inventory_items_status ON inventory_items(status);
CREATE INDEX idx_inventory_items_last_movement ON inventory_items(last_movement_date);
CREATE INDEX idx_movements_item_id ON movements(item_id);
CREATE INDEX idx_movements_date ON movements(date);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updating updated_at
CREATE TRIGGER update_inventory_items_updated_at
    BEFORE UPDATE ON inventory_items
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Create view for inventory statistics
CREATE OR REPLACE VIEW inventory_stats AS
SELECT
    COUNT(*) as total_items,
    COUNT(*) FILTER (WHERE status = 'critical') as critical_items,
    COUNT(*) FILTER (WHERE status = 'non-moving') as non_moving_items,
    COUNT(*) FILTER (WHERE status = 'slow-moving') as slow_moving_items,
    COUNT(*) FILTER (WHERE status = 'moving') as moving_items
FROM inventory_items;
