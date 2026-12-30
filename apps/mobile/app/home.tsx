import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator, Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { api, clearToken, getToken } from '../lib/api';

const C = { bg: '#07090D', card: '#10151D', lime: '#B6FF3B', cyan: '#39E6D2', purple: '#A78BFA', amber: '#FFB84D', text: '#EDF5F7', muted: '#8A97A8', line: 'rgba(255,255,255,0.08)', danger: '#FF5C7A' };

type Tab = 'home' | 'worlds' | 'ranks';

export default function HomeScreen() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('home');
  const [data, setData] = useState<any>(null);
  const [board, setBoard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    try {
      const token = await getToken();
      if (!token) { router.replace('/'); return; }
      const [d, lb] = await Promise.all([api('/gamification/dashboard', { token }), api('/gamification/leaderboard?scope=global', { token })]);
      setData(d);
      setBoard(lb.entries || []);
      setError('');
    } catch (e: any) {
      if (String(e?.message || '').toLowerCase().includes('session') || String(e?.message || '').includes('Authentication')) {
        await clearToken();
        router.replace('/');
        return;
      }
      setError(e?.message || 'Could not load your dashboard.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  useEffect(() => { void load(); }, [load]);

  const claim = async (id: string) => {
    setBusy(id);
    try {
      const res = await api(`/gamification/missions/${id}/claim`, { method: 'POST' });
      await load();
      setError('');
      if (res?.xpAwarded) setError('');
    } catch (e: any) {
      setError(e?.message || 'Could not claim reward.');
    } finally {
      setBusy('');
    }
  };

  const logout = async () => { await clearToken(); router.replace('/'); };

  if (loading) return <View style={[s.root, { justifyContent: 'center', alignItems: 'center' }]}><ActivityIndicator color={C.lime} size="large" /><Text style={{ color: C.muted, marginTop: 12 }}>Summoning your monster…</Text></View>;
  if (!data) return <View style={[s.root, { padding: 24, paddingTop: 80 }]}><Text style={s.h2}>Could not load</Text><Text style={s.muted}>{error || 'Unknown error'}</Text><Pressable style={s.primary} onPress={load}><Text style={s.primaryText}>Try again</Text></Pressable></View>;

  const { user, stats } = data;

  return (
    <View style={s.root}>
      <ScrollView contentContainerStyle={s.scroll} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(); }} tintColor={C.lime} />}>
        <View style={s.header}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Image source={require('../assets/icon.png')} style={s.logo} />
            <View><Text style={s.brand}>DSA MONSTER</Text><Text style={s.tag}>SEASON 01</Text></View>
          </View>
          <Pressable onPress={logout} style={s.logout}><Text style={s.logoutText}>Sign out</Text></Pressable>
        </View>

        {error ? <View style={s.errorBox}><Text style={{ color: '#FF8DA1', fontSize: 12 }}>{error}</Text></View> : null}

        {tab === 'home' && (
          <>
            <LinearGradient colors={['#141D27', '#0B1118']} style={s.heroCard}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <Image source={require('../assets/icon.png')} style={s.avatar} />
                <View style={{ flex: 1 }}>
                  <Text style={s.muted}>WELCOME BACK, MONSTER</Text>
                  <Text style={s.name}>{user.name}</Text>
                  <Text style={{ color: C.cyan, fontSize: 12, fontWeight: '700', marginTop: 2 }}>Level {user.level} · {user.rankInfo.name}</Text>
                </View>
                <View style={s.streak}><Text style={{ color: C.lime, fontWeight: '800', fontSize: 16 }}>{user.streak}</Text><Text style={{ color: C.muted, fontSize: 8, fontWeight: '700' }}>STREAK</Text></View>
              </View>
              <View style={{ marginTop: 16 }}>
                <View style={s.rowBetween}><Text style={s.muted}>Level progress</Text><Text style={{ color: C.lime, fontSize: 11, fontWeight: '700' }}>{user.xp.toLocaleString()} XP</Text></View>
                <View style={s.bar}><View style={[s.barFill, { width: `${user.levelProgress.percent}%` }]} /></View>
                <Text style={[s.muted, { fontSize: 10, marginTop: 5 }]}>{user.levelProgress.xpToNext} XP to level {user.level + 1}</Text>
              </View>
            </LinearGradient>

            <View style={s.statsGrid}>
              {[['Solved', `${stats.problemsSolved}/${stats.totalProblems}`, C.lime], ['Lessons', `${stats.lessonsCompleted}/${stats.totalLessons}`, C.cyan], ['Bosses', `${stats.bossesDefeated}/${stats.totalBosses}`, C.purple], ['Rank', `#${stats.rank}`, C.amber]].map(([label, value, color]) => (
                <View key={label as string} style={s.statTile}><Text style={s.muted}>{label}</Text><Text style={[s.statValue, { color: color as string }]}>{value}</Text></View>
              ))}
            </View>

            {data.continueLesson && (
              <View style={s.card}>
                <Text style={s.eyebrow}>CONTINUE LEARNING</Text>
                <Text style={s.muted}>{data.continueLesson.worldTitle}</Text>
                <Text style={s.h2}>{data.continueLesson.title}</Text>
                <View style={{ flexDirection: 'row', gap: 14, marginTop: 8 }}>
                  <Text style={s.chip}>{data.continueLesson.minutes} min</Text>
                  <Text style={[s.chip, { color: C.lime }]}>+{data.continueLesson.xpReward} XP</Text>
                  <Text style={s.chip}>English + ಕನ್ನಡ</Text>
                </View>
                <Text style={[s.muted, { fontSize: 12, marginTop: 10, lineHeight: 18 }]}>Open the lesson on web or use the same account on any device — your progress syncs through the shared API.</Text>
              </View>
            )}

            <Text style={s.section}>Daily missions</Text>
            {data.dailyMissions.map((m: any) => (
              <View key={m.id} style={s.card}>
                <View style={s.rowBetween}>
                  <View style={{ flex: 1, paddingRight: 10 }}><Text style={s.missionTitle}>{m.title}</Text><Text style={[s.muted, { fontSize: 11, marginTop: 2 }]}>{m.description}</Text></View>
                  <Text style={{ color: C.lime, fontSize: 11, fontWeight: '800' }}>+{m.xpReward} XP</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 }}>
                  <View style={[s.bar, { flex: 1, marginTop: 0 }]}><View style={[s.barFill, { width: `${m.percent}%` }]} /></View>
                  <Text style={[s.muted, { fontSize: 10 }]}>{Math.min(m.progress, m.targetCount)}/{m.targetCount}</Text>
                  {m.claimed ? <Text style={{ color: C.muted, fontSize: 10, fontWeight: '700' }}>Claimed</Text> : m.completed ? (
                    <Pressable style={s.claimBtn} onPress={() => claim(m.id)} disabled={busy === m.id}><Text style={s.claimText}>{busy === m.id ? '…' : 'Claim'}</Text></Pressable>
                  ) : <Text style={{ color: C.muted, fontSize: 10 }}>In progress</Text>}
                </View>
              </View>
            ))}
          </>
        )}

        {tab === 'worlds' && (
          <>
            <Text style={s.h1}>The DSA Universe</Text>
            <Text style={[s.muted, { marginTop: 6, marginBottom: 14, lineHeight: 20 }]}>{data.worlds.filter((w: any) => w.status !== 'LOCKED').length} of 14 worlds open at level {user.level}. Each world has 3 lessons, practice challenges and a boss.</Text>
            {data.worlds.map((w: any) => (
              <View key={w.slug} style={[s.card, { opacity: w.status === 'LOCKED' ? 0.55 : 1 }]}>
                <View style={s.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: w.accent, fontSize: 9.5, fontWeight: '800', letterSpacing: 1.2 }}>WORLD {String(w.order).padStart(2, '0')} · {w.status.replace('_', ' ')}</Text>
                    <Text style={s.h3}>{w.title}</Text>
                    <Text style={[s.muted, { fontSize: 11, marginTop: 3 }]}>{w.subtitle}</Text>
                  </View>
                  <Text style={[s.chip, { color: w.status === 'LOCKED' ? C.muted : w.accent }]}>{w.status === 'LOCKED' ? `Lv ${w.minLevel}` : `${w.percent}%`}</Text>
                </View>
                <View style={[s.bar, { marginTop: 12 }]}><View style={[s.barFill, { width: `${w.percent}%`, backgroundColor: w.accent }]} /></View>
                <Text style={[s.muted, { fontSize: 10, marginTop: 6 }]}>{w.lessonsCompleted}/{w.lessonsTotal} lessons · Boss: {w.bossDefeated ? 'defeated' : w.bossTitle || w.boss?.title || 'alive'}</Text>
              </View>
            ))}
          </>
        )}

        {tab === 'ranks' && (
          <>
            <Text style={s.h1}>Leaderboard</Text>
            <Text style={[s.muted, { marginTop: 6, marginBottom: 14 }]}>Top monsters by total XP · you are #{stats.rank} of {stats.totalStudents}.</Text>
            {board.map((e: any) => (
              <View key={e.id} style={[s.rankRow, e.isMe && { borderColor: 'rgba(182,255,59,0.35)', backgroundColor: 'rgba(182,255,59,0.06)' }]}>
                <Text style={[s.rankNum, { color: e.rank <= 3 ? C.amber : C.muted }]}>#{e.rank}</Text>
                <View style={{ flex: 1 }}><Text style={{ color: C.text, fontSize: 13, fontWeight: '700' }}>{e.name} {e.isMe ? '· you' : ''}</Text><Text style={[s.muted, { fontSize: 10 }]}>{e.college} · Lv {e.level} · {e.rankName}</Text></View>
                <Text style={{ color: C.lime, fontSize: 12, fontWeight: '800' }}>{e.xp.toLocaleString()}</Text>
              </View>
            ))}
          </>
        )}
      </ScrollView>

      <View style={s.tabBar}>
        {([['home', 'Home'], ['worlds', 'Worlds'], ['ranks', 'Ranks']] as [Tab, string][]).map(([key, label]) => (
          <Pressable key={key} style={s.tabBtn} onPress={() => setTab(key)}>
            <View style={[s.tabDot, tab === key && { backgroundColor: C.lime }]} />
            <Text style={{ color: tab === key ? C.lime : C.muted, fontSize: 11, fontWeight: '700' }}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  scroll: { padding: 18, paddingTop: 54, paddingBottom: 100 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  logo: { width: 34, height: 34, borderRadius: 10 },
  brand: { color: C.text, fontSize: 16, fontWeight: '800', letterSpacing: -0.3 },
  tag: { color: C.muted, fontSize: 8, fontWeight: '800', letterSpacing: 2 },
  logout: { borderWidth: 1, borderColor: C.line, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  logoutText: { color: C.muted, fontSize: 11, fontWeight: '700' },
  errorBox: { borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,92,122,0.3)', backgroundColor: 'rgba(255,92,122,0.08)', padding: 12, marginBottom: 12 },
  heroCard: { borderRadius: 22, borderWidth: 1, borderColor: C.line, padding: 16 },
  avatar: { width: 62, height: 62, borderRadius: 18, borderWidth: 1.5, borderColor: 'rgba(182,255,59,0.5)' },
  name: { color: C.text, fontSize: 21, fontWeight: '800', marginTop: 2 },
  streak: { alignItems: 'center', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(182,255,59,0.25)', backgroundColor: 'rgba(182,255,59,0.08)', paddingHorizontal: 12, paddingVertical: 8 },
  muted: { color: C.muted, fontSize: 11 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bar: { height: 7, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden', marginTop: 7 },
  barFill: { height: '100%', borderRadius: 99, backgroundColor: C.lime },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  statTile: { width: '48.6%', backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.line, padding: 13, marginBottom: 2 },
  statValue: { fontSize: 22, fontWeight: '800', marginTop: 4 },
  card: { backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.line, padding: 15, marginTop: 12 },
  eyebrow: { color: C.lime, fontSize: 9, fontWeight: '800', letterSpacing: 1.5, marginBottom: 6 },
  h1: { color: C.text, fontSize: 28, fontWeight: '800', letterSpacing: -0.8 },
  h2: { color: C.text, fontSize: 18, fontWeight: '800', marginTop: 4, letterSpacing: -0.3 },
  h3: { color: C.text, fontSize: 16, fontWeight: '800', marginTop: 3 },
  chip: { color: C.muted, fontSize: 10, fontWeight: '600' },
  section: { color: C.text, fontSize: 17, fontWeight: '800', marginTop: 20, marginBottom: 2 },
  missionTitle: { color: C.text, fontSize: 13, fontWeight: '700' },
  claimBtn: { backgroundColor: C.lime, borderRadius: 9, paddingHorizontal: 12, paddingVertical: 6 },
  claimText: { color: '#07090D', fontSize: 11, fontWeight: '800' },
  rankRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 12, marginBottom: 8 },
  rankNum: { width: 30, fontSize: 13, fontWeight: '800' },
  tabBar: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', backgroundColor: 'rgba(8,11,17,0.97)', borderTopWidth: 1, borderTopColor: C.line, paddingBottom: 22, paddingTop: 10 },
  tabBtn: { flex: 1, alignItems: 'center', gap: 5 },
  tabDot: { width: 18, height: 3, borderRadius: 2, backgroundColor: 'transparent' },
  primary: { backgroundColor: C.lime, borderRadius: 13, paddingVertical: 14, alignItems: 'center', marginTop: 20 },
  primaryText: { color: '#07090D', fontSize: 14, fontWeight: '800' },
});
