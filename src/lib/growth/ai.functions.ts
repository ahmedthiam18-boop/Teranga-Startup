import { createServerFn } from '@tanstack/react-start';
import { getRequest } from '@tanstack/react-start/server';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { proposalSchema } from './schema';

export const generateGrowth = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => proposalSchema.parse(input)).handler(async ({ data, context }) => {
  const { data: admin, error } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (error || !admin) throw new Error('Accès réservé aux administrateurs.');
  const settings = await context.supabase.from('growth_settings').select('*').maybeSingle();
  if (settings.error) throw new Error(settings.error.message);
  if (settings.data?.ai_pause_reason) return { text: '', error: settings.data.ai_pause_reason };
  const key = process.env['LOVABLE_API_KEY'];
  if (!key) return { text: '', error: 'La génération IA n’est pas configurée.' };
  const { createResponsesCall } = await import('./responses.server');
  const { APICallError } = await import('ai');
  try {
    const { result } = createResponsesCall(getRequest(), { baseURL: 'https://ai.gateway.lovable.dev/v1', apiKey: key, model: 'openai/gpt-6-astra' }, [{ role: 'user', content: JSON.stringify(data) }], `Tu es TERANGA GROWTH AI, directeur marketing et growth de TERANGA STARTUP au Sénégal. Français par défaut. Informer. Former. Orienter. Connecter. Votre projet mérite les bonnes connexions. Budget publicitaire strictement 0 FCFA : croissance organique. Tu analyses, conseilles, rédiges et prépares uniquement. Tu ne publies, n'envoies et n'exécutes jamais rien. Aucun outil externe. Ne prétends jamais être connecté à un réseau. Aucun chiffre de performance inventé. Données de marque : ${JSON.stringify(settings.data ?? {})}. Livre une proposition exploitable avec segments, étapes et CTA si pertinent. Pour un contenu, inclus un texte adapté au canal choisi (LinkedIn professionnel, Facebook communautaire, Instagram visuel), un brief visuel, CTA et hashtags. Pour stratégie/campagne : parcours visiteur > inscription > profil complété > action utile, objectifs explicitement classés comme objectifs et non résultats. Termine par les points à faire valider humainement.`);
    const text = await result.text;
    if (!text.trim()) return { text: '', error: 'La génération n’a renvoyé aucun contenu. Aucune proposition enregistrée.' };
    return { text, error: null };
  } catch (err) {
    const status = APICallError.isInstance(err) ? err.statusCode : undefined;
    let message = 'La génération a échoué. Aucun contenu n’a été enregistré.';
    if (APICallError.isInstance(err) && err.responseBody) {
      try { const parsed = JSON.parse(err.responseBody); message = parsed.message ?? parsed.error?.message ?? message; } catch { /* Keep safe message. */ }
    }
    if (status === 402 || status === 403) {
      await context.supabase.from('growth_settings').upsert({ id: 'brand', ai_pause_reason: message, updated_by: context.userId });
    }
    return { text: '', error: message };
  }
});