-- AgriSathi Database Schema
-- Database: agrisathi_1

CREATE TABLE IF NOT EXISTS farmers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(255) NOT NULL,
    mobile_number VARCHAR(20) UNIQUE NOT NULL,
    email VARCHAR(255),
    password_hash VARCHAR(255),
    profile_photo TEXT,
    preferred_language VARCHAR(10) DEFAULT 'en',
    state VARCHAR(100),
    district VARCHAR(100),
    mandal VARCHAR(100),
    village VARCHAR(100),
    address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS farms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farmer_id UUID NOT NULL REFERENCES farmers(id) ON DELETE CASCADE,
    farm_name VARCHAR(255),
    farm_location TEXT,
    state VARCHAR(100),
    district VARCHAR(100),
    mandal VARCHAR(100),
    village VARCHAR(100),
    survey_number VARCHAR(100),
    total_land_area DECIMAL(10,2),
    land_area_unit VARCHAR(20) DEFAULT 'acres',
    soil_type VARCHAR(50),
    irrigation_type VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS farm_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farmer_id UUID NOT NULL REFERENCES farmers(id) ON DELETE CASCADE,
    schedule_name VARCHAR(255) NOT NULL,
    farm_name VARCHAR(255),
    crop_name VARCHAR(100),
    crop_variety VARCHAR(100),
    soil_type VARCHAR(50),
    soil_details TEXT,
    season VARCHAR(50),
    water_source VARCHAR(100),
    irrigation_method VARCHAR(100),
    land_size DECIMAL(10,2) DEFAULT 1,
    land_unit VARCHAR(20) DEFAULT 'acres',
    sowing_date TIMESTAMP WITH TIME ZONE,
    days_after_sowing INTEGER DEFAULT 0,
    current_growth_stage VARCHAR(100) DEFAULT 'Not started',
    state VARCHAR(100),
    district VARCHAR(100),
    mandal VARCHAR(100),
    village VARCHAR(100),
    latitude DECIMAL(10,7),
    longitude DECIMAL(10,7),
    preferred_language VARCHAR(10) DEFAULT 'en',
    status VARCHAR(50) DEFAULT 'Active',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_farm_schedules_farmer_id ON farm_schedules(farmer_id);
CREATE INDEX IF NOT EXISTS idx_farm_schedules_active ON farm_schedules(farmer_id, is_active);
CREATE INDEX IF NOT EXISTS idx_farm_schedules_status ON farm_schedules(farmer_id, status);
