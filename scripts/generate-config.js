const fs = require('fs');
const path = require('path');

// Paths
const rootDir = path.join(__dirname, '..');
const setupConfigPath = path.join(rootDir, 'setup.json');
const mobileEnvPath = path.join(rootDir, '.env');
const adminEnvPath = path.join(rootDir, 'admin-web', '.env');
const sqlTemplatePath = path.join(rootDir, 'supabase', 'full_schema_dump.sql');
const sqlOutputPath = path.join(rootDir, 'supabase', 'final_schema.sql');

// Read Config
if (!fs.existsSync(setupConfigPath)) {
    console.error('❌ setup.json not found! Please rename setup_template.json (if provided) or create one.');
    process.exit(1);
}

let config;
try {
    config = JSON.parse(fs.readFileSync(setupConfigPath, 'utf8'));
} catch (e) {
    console.error('❌ Failed to parse setup.json. Make sure it is valid JSON.');
    process.exit(1);
}

// Validate Config
const { project_url, anon_key, gemini_api_key } = config;
if (!project_url || !anon_key || !gemini_api_key || project_url.includes('your-project-id')) {
    console.error('⚠️  Warning: It looks like you haven\'t filled out setup.json with real values yet.');
    console.error('   Please edit setup.json and try again.');
    // We continue anyway in case they are just testing
}

console.log('🔄 Generating configuration files...');

// 1. Generate Mobile .env
const mobileEnvContent = `EXPO_PUBLIC_SUPABASE_URL=${project_url}
EXPO_PUBLIC_SUPABASE_ANON_KEY=${anon_key}
EXPO_PUBLIC_GEMINI_API_KEY=${gemini_api_key}
`;
fs.writeFileSync(mobileEnvPath, mobileEnvContent);
console.log('✅ Created .env (Mobile App)');

// 2. Generate Admin Web .env
const adminEnvContent = `VITE_SUPABASE_URL=${project_url}
VITE_SUPABASE_ANON_KEY=${anon_key}
VITE_GEMINI_API_KEY=${gemini_api_key}
`;
fs.writeFileSync(adminEnvPath, adminEnvContent);
console.log('✅ Created admin-web/.env (Admin Web)');

// 3. Generate SQL Schema
if (fs.existsSync(sqlTemplatePath)) {
    let sqlContent = fs.readFileSync(sqlTemplatePath, 'utf8');

    // Replace placeholders
    // We handle the URL carefully to handle trailing slashes if user added them
    const cleanUrl = project_url.replace(/\/$/, '');

    // Replace URL in trigger function
    // Looking for: url := 'https://[YOUR_PROJECT_ID].supabase.co/functions/v1/analyze-diary',
    // Our existing dummy was: url := 'https://[YOUR_PROJECT_ID].supabase.co/functions/v1/analyze-diary',
    // We simply replace the whole string placeholder we put in earlier

    // Extract Project ID from URL if possible, or just replace the whole placeholders
    // The placeholder in sql file is: https://[YOUR_PROJECT_ID].supabase.co
    // The user inputs: https://foobar.supabase.co

    // Simple replacement strategy: replace specific placeholder strings
    // In step 113, I set the placeholders to:
    // url := 'https://[YOUR_PROJECT_ID].supabase.co/functions/v1/analyze-diary',
    // headers := '{"Content-Type": "application/json", "Authorization": "Bearer [YOUR_ANON_KEY]"}'::jsonb,

    // We can regex replace the whole URL line just to be safe and robust
    sqlContent = sqlContent.replace(
        /url := 'https:\/\/\[YOUR_PROJECT_ID\]\.supabase\.co\/functions\/v1\/analyze-diary'/,
        `url := '${cleanUrl}/functions/v1/analyze-diary'`
    );

    sqlContent = sqlContent.replace(
        /Bearer \[YOUR_ANON_KEY\]/g,
        `Bearer ${anon_key}`
    );

    fs.writeFileSync(sqlOutputPath, sqlContent);
    console.log('✅ Created supabase/final_schema.sql (Ready to run in Supabase SQL Editor)');
    console.log('   (Values injected: Project URL and Anon Key)');
} else {
    console.error('⚠️  Could not find supabase/full_schema_dump.sql to inject values.');
}

console.log('\n🎉 Setup Complete! You can now run the app.');
