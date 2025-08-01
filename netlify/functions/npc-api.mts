// NPC API Serverless Function for Netlify
import type { Context, Config } from "@netlify/functions";
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabaseUrl = Netlify.env.get('VITE_SUPABASE_URL') || '';
const supabaseServiceKey = Netlify.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

interface NPCRequest {
  action: 'create' | 'update' | 'delete' | 'get' | 'list';
  npcId?: string;
  sessionId?: string;
  npcData?: any;
  filters?: any;
}

export default async (req: Request, context: Context) => {
  // CORS headers
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  };

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const url = new URL(req.url);
    const pathSegments = url.pathname.split('/').filter(Boolean);
    
    // Extract action from path: /api/npc/{action} or /api/npc/{npcId}
    const action = pathSegments[pathSegments.length - 1];
    
    let requestData: NPCRequest;
    
    if (req.method === 'GET') {
      // Handle GET requests
      const searchParams = url.searchParams;
      requestData = {
        action: action === 'list' ? 'list' : 'get',
        npcId: action !== 'list' ? action : undefined,
        sessionId: searchParams.get('sessionId') || undefined,
        filters: Object.fromEntries(searchParams.entries())
      };
    } else {
      // Handle POST/PUT/DELETE requests
      const body = await req.json();
      requestData = {
        action: req.method === 'POST' ? 'create' : req.method === 'PUT' ? 'update' : 'delete',
        ...body
      };
    }

    let response;

    switch (requestData.action) {
      case 'create':
        response = await createNPC(requestData.npcData);
        break;
      
      case 'update':
        response = await updateNPC(requestData.npcId!, requestData.npcData);
        break;
      
      case 'delete':
        response = await deleteNPC(requestData.npcId!);
        break;
      
      case 'get':
        response = await getNPC(requestData.npcId!);
        break;
      
      case 'list':
        response = await listNPCs(requestData.sessionId, requestData.filters);
        break;
      
      default:
        return new Response(
          JSON.stringify({ error: 'Invalid action' }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
    }

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('NPC API Error:', error);
    
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
};

// NPC CRUD operations
async function createNPC(npcData: any) {
  const { data, error } = await supabase
    .from('tavern_npcs')
    .insert([{
      ...npcData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }])
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create NPC: ${error.message}`);
  }

  return { success: true, data };
}

async function updateNPC(npcId: string, npcData: any) {
  const { data, error } = await supabase
    .from('tavern_npcs')
    .update({
      ...npcData,
      updated_at: new Date().toISOString()
    })
    .eq('id', npcId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update NPC: ${error.message}`);
  }

  return { success: true, data };
}

async function deleteNPC(npcId: string) {
  const { error } = await supabase
    .from('tavern_npcs')
    .delete()
    .eq('id', npcId);

  if (error) {
    throw new Error(`Failed to delete NPC: ${error.message}`);
  }

  return { success: true, message: 'NPC deleted successfully' };
}

async function getNPC(npcId: string) {
  const { data, error } = await supabase
    .from('tavern_npcs')
    .select('*')
    .eq('id', npcId)
    .single();

  if (error) {
    throw new Error(`Failed to get NPC: ${error.message}`);
  }

  return { success: true, data };
}

async function listNPCs(sessionId?: string, filters?: any) {
  let query = supabase
    .from('tavern_npcs')
    .select('*');

  if (sessionId) {
    query = query.eq('session_id', sessionId);
  }

  // Apply additional filters
  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (key !== 'sessionId' && value !== null && value !== undefined) {
        query = query.eq(key, value);
      }
    });
  }

  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to list NPCs: ${error.message}`);
  }

  return { success: true, data };
}

export const config: Config = {
  path: "/api/npc/*"
};
