-- Add new columns for inclusive rehabilitation assessment
ALTER TABLE public.functional_assessments
ADD COLUMN IF NOT EXISTS rehab_intensity TEXT CHECK (rehab_intensity IN ('light', 'moderate', 'intense', 'none')),
ADD COLUMN IF NOT EXISTS rehab_duration TEXT CHECK (rehab_duration IN ('under_30', '30_to_60', 'over_60')),
ADD COLUMN IF NOT EXISTS injury_incident BOOLEAN DEFAULT FALSE;

-- Optional: Drop old columns if you want to clean up immediately, 
-- but usually better to keep them for a while or migrate data.
-- ALTER TABLE public.functional_assessments DROP COLUMN IF EXISTS walking_distance;
-- ALTER TABLE public.functional_assessments DROP COLUMN IF EXISTS fall_incident;
