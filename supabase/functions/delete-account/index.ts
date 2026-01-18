import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        // 1. Get the user from the authorization header (JWT)
        const authHeader = req.headers.get('Authorization');
        if (!authHeader) {
            throw new Error('Missing Authorization header');
        }

        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_ANON_KEY') ?? '',
            { global: { headers: { Authorization: authHeader } } }
        );

        const { data: { user }, error: userError } = await supabaseClient.auth.getUser();

        if (userError || !user) {
            throw new Error('Invalid user token');
        }

        // 2. Initialize Admin Client (Service Role)
        const supabaseAdmin = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        );

        // 3. Delete the user (This cascades to data if configured, or we delete manually)
        // Note: If ON DELETE CASCADE is not set in DB, we should manually delete data first.
        // Given the schema, we didn't explicitly set CASCADE. Let's delete data manually to be safe.

        // 3. Delete the user data
        // Explicitly delete from all tables to handle potential orphans (where log_id might be null)
        // and to ensure foreign key constraints don't block auth user deletion.
        
        await supabaseAdmin.from('chat_messages').delete().eq('user_id', user.id);
        await supabaseAdmin.from('functional_assessments').delete().eq('user_id', user.id);
        await supabaseAdmin.from('daily_logs').delete().eq('user_id', user.id); // Cascades to linked items anyway
        await supabaseAdmin.from('medical_summaries').delete().eq('user_id', user.id);
        await supabaseAdmin.from('profiles').delete().eq('id', user.id);

        // 4. Delete from Auth
        const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(user.id);

        if (deleteError) throw deleteError;

        return new Response(
            JSON.stringify({ success: true }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
        );

    } catch (error: any) {
        return new Response(
            JSON.stringify({ error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
        );
    }
});
