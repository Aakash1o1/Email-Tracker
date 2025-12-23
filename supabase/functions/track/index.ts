// supabase/functions/track/index.ts

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const PIXEL_B64 = 'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

Deno.serve(async (req) => {
  try {
    // Use the service_role key, which has admin privileges to write to the DB.
    // This is necessary because the email client calling this function is not authenticated.
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const url = new URL(req.url);
    const email_id = url.searchParams.get('email_id');

    if (!email_id) {
      // If no email_id is provided, just return the pixel without logging.
      console.log("Track request received without email_id. Serving pixel only.");
    } else {
        const ip_address = req.headers.get('x-forwarded-for')?.split(',')[0].trim();
        const user_agent = req.headers.get('user-agent');

        const { data: firstOpen, error: findError } = await supabaseClient
          .from('tracking_events')
          .select('id, ip_address')
          .eq('email_id', email_id)
          .eq('action_type', 'opened')
          .limit(1);

        if (findError) throw findError;

        let action_type = 'opened';
        let shouldLog = true;

        if (firstOpen && firstOpen.length > 0) {
          const { data: existingIp, error: ipError } = await supabaseClient
            .from('tracking_events')
            .select('id')
            .eq('email_id', email_id)
            .eq('ip_address', ip_address);
          
          if (ipError) throw ipError;

          if (!existingIp || existingIp.length === 0) {
            action_type = 'forwarded';
          } else {
            shouldLog = false;
          }
        }

        if (shouldLog) {
          const { error: insertError } = await supabaseClient
            .from('tracking_events')
            .insert({ email_id, action_type, ip_address, user_agent });
          
          if (insertError) throw insertError;
          console.log(`Logged '${action_type}' for email_id: ${email_id}`);
        }
    }

    // This section runs for ALL requests to ensure the pixel is always served.
    const pixel = atob(PIXEL_B64);
    const pixelBuffer = new Uint8Array(pixel.length);
    for (let i = 0; i < pixel.length; i++) {
        pixelBuffer[i] = pixel.charCodeAt(i);
    }
    
    return new Response(pixelBuffer, {
      headers: { 
        'Content-Type': 'image/png',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Access-Control-Allow-Origin': '*'
      },
    });

  } catch (error) {
    console.error("Error in track function:", error);
    // Even if there's an error, we must return a valid response.
    // Returning a 500 error will cause a broken image icon in the email.
    return new Response(error.message, { status: 500 });
  }
});