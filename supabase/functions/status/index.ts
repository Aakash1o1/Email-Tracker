// supabase/functions/status/index.ts

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

Deno.serve(async (req) => {
  // This function is called for a preflight request. We need to handle it.
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { 
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    } });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );


    const { email_id } = await req.json();

    if (!email_id) {
      throw new Error("Missing email_id in request body");
    }

    const { data: events, error } = await supabaseClient
      .from('tracking_events')
      .select('action_type, created_at, ip_address, user_agent') // Fetch everything
      .eq('email_id', email_id)
      .order('created_at', { ascending: true });

    if (error) throw error;
    
    // Format the data into the required JSON structure
    const response_format = [{
        email_id: email_id,
        actions: events.map(event => ({
            action_type: event.action_type,
            timestamp: new Date(event.created_at).toISOString(),
            ip_address: event.ip_address,
            user_agent: event.user_agent
        }))
    }];

    return new Response(
      JSON.stringify(response_format),
      { headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } },
    )
  } catch (err) {
    return new Response(String(err?.message ?? err), { 
      status: 500, 
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
    })
  }
})