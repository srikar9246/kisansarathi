
import { AgriTool } from './types';

export const TOOLS: AgriTool[] = [
  { id: 'weather', name: 'AI Weather', icon: 'partly_cloudy_day', description: 'Hyper-local forecasting.', color: 'from-blue-400 to-cyan-500', angle: 0 },
  { id: 'prediction', name: 'Crop Forecast', icon: 'query_stats', description: 'Yield & growth projections.', color: 'from-green-400 to-emerald-600', angle: 45 },
  { id: 'swap', name: 'Agri-Swap', icon: 'swap_horiz', description: 'Peer-to-peer resource exchange.', color: 'from-orange-400 to-amber-500', angle: 90 },
  { id: 'soil', name: 'Soil Analysis', icon: 'science', description: 'Real-time microbiome data.', color: 'from-yellow-400 to-orange-500', angle: 135 },
  { id: 'pest', name: 'Pest AI', icon: 'bug_report', description: 'Early detection & diagnosis.', color: 'from-red-400 to-rose-600', angle: 180 },
  { id: 'irrigation', name: 'Smart Water', icon: 'water_drop', description: 'Precision irrigation control.', color: 'from-sky-400 to-blue-600', angle: 225 },
  { id: 'analytics', name: 'Profit Edge', icon: 'account_balance_wallet', description: 'Market trends & ROI stats.', color: 'from-emerald-400 to-teal-600', angle: 270 },
  { id: 'support', name: 'Expert Chat', icon: 'psychology', description: '24/7 AI agronomist access.', color: 'from-indigo-400 to-purple-500', angle: 315 },
];
