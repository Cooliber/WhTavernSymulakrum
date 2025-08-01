-- Create adventure_diagrams table for storing flowchart diagrams
CREATE TABLE IF NOT EXISTS adventure_diagrams (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  nodes JSONB NOT NULL DEFAULT '[]'::jsonb,
  edges JSONB NOT NULL DEFAULT '[]'::jsonb,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_adventure_diagrams_user_id ON adventure_diagrams(user_id);
CREATE INDEX IF NOT EXISTS idx_adventure_diagrams_created_at ON adventure_diagrams(created_at);
CREATE INDEX IF NOT EXISTS idx_adventure_diagrams_updated_at ON adventure_diagrams(updated_at);
CREATE INDEX IF NOT EXISTS idx_adventure_diagrams_title ON adventure_diagrams USING gin(to_tsvector('english', title));

-- Create trigger to automatically update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_adventure_diagrams_updated_at 
    BEFORE UPDATE ON adventure_diagrams 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE adventure_diagrams ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own diagrams" ON adventure_diagrams
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own diagrams" ON adventure_diagrams
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own diagrams" ON adventure_diagrams
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own diagrams" ON adventure_diagrams
    FOR DELETE USING (auth.uid() = user_id);

-- Grant permissions
GRANT ALL ON adventure_diagrams TO authenticated;
GRANT USAGE ON SCHEMA public TO authenticated;
