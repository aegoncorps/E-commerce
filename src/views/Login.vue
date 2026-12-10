<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { authRequest, currentUser, refreshSession, signOut } from '../auth'
const route = useRoute()
const router = useRouter()
const mode = ref<'login' | 'register'>('login')
const name = ref('')
const email = ref('')
const password = ref('')
const error = ref('')
const busy = ref(false)
const loading = ref(true)
onMounted(async () => { await refreshSession(); loading.value = false })
async function logout() { busy.value = true; error.value = ''; try { await signOut() } catch { error.value = 'Não foi possível sair. Tente novamente.' } finally { busy.value = false } }
async function submit() {
  busy.value = true; error.value = ''
  try {
    const result = await authRequest(mode.value === 'login' ? 'login' : 'register', mode.value === 'login' ? { email: email.value, password: password.value } : { name: name.value, email: email.value, password: password.value })
    currentUser.value = result.user || null
    if (route.query.redirect === '/admin' && currentUser.value?.role === 'ADMIN') await router.push('/admin')
  } catch (e) { error.value = e instanceof Error ? e.message : 'Não foi possível acessar a conta.' } finally { password.value = ''; busy.value = false }
}
</script>
<template>
  <main class="auth-page"><div v-if="loading" class="auth-card">Carregando sua conta...</div><div v-else-if="currentUser" class="auth-card"><span class="auth-eyebrow">AEGON STORE / SUA CONTA</span><h1>Olá, {{ currentUser.name }}.</h1><p>{{ currentUser.email }}</p><p v-if="route.query.redirect === '/admin' && currentUser.role !== 'ADMIN'" class="auth-error" role="alert">Esta conta não tem acesso ao painel administrativo.</p><RouterLink v-if="currentUser.role === 'ADMIN'" class="auth-submit" to="/admin">Acessar painel administrativo</RouterLink><button class="auth-switch" type="button" :disabled="busy" @click="logout">Sair da conta</button><p v-if="error" class="auth-error" role="alert">{{ error }}</p><RouterLink to="/">Voltar à loja</RouterLink></div><form v-else class="auth-card" @submit.prevent="submit"><span class="auth-eyebrow">AEGON STORE / SUA CONTA</span><h1>{{ mode === 'login' ? 'Que bom ter você de volta.' : 'Crie sua conta.' }}</h1><p>{{ mode === 'login' ? 'Entre para acessar sua conta.' : 'Crie uma conta para a loja Aegon.' }}</p><label v-if="mode === 'register'">Nome<input v-model.trim="name" required maxlength="100" autocomplete="name" /></label><label>E-mail<input v-model.trim="email" required type="email" maxlength="150" autocomplete="email" /></label><label>Senha<input v-model="password" required type="password" minlength="12" maxlength="128" :autocomplete="mode === 'login' ? 'current-password' : 'new-password'" /><small v-if="mode === 'register'">Use pelo menos 12 caracteres.</small></label><p v-if="error" class="auth-error" role="alert">{{ error }}</p><button class="auth-submit" type="submit" :disabled="busy">{{ busy ? 'Aguarde...' : mode === 'login' ? 'Entrar' : 'Criar conta' }}</button><button class="auth-switch" type="button" @click="mode = mode === 'login' ? 'register' : 'login'; error = ''">{{ mode === 'login' ? 'Ainda não tem conta? Cadastre-se' : 'Já tem conta? Entrar' }}</button><RouterLink to="/">Voltar à loja</RouterLink></form></main>
</template>
<style scoped>
.auth-page{min-height:70vh;display:grid;place-items:center;padding:48px 20px;background:#fff1e4}.auth-card{width:min(100%,440px);background:#fffaf4;border:1px solid #ebd8c6;border-radius:20px;padding:32px;display:grid;gap:16px;color:#0a2844}.auth-card h1{font-size:28px;line-height:1.1}.auth-card p{color:#5d7185;font-size:14px}.auth-eyebrow{color:#0045ba;font-size:11px;letter-spacing:.1em;font-weight:800}.auth-card label{display:grid;gap:8px;font-size:13px;font-weight:700}.auth-card input{border:1px solid #dbc7b4;border-radius:9px;padding:14px;background:white;color:#0a2844}.auth-card small{color:#627386}.auth-submit{background:#0045ba;color:white;border-radius:30px;padding:15px;font-weight:800}.auth-submit:disabled{opacity:.6}.auth-switch,.auth-card a{color:#0045ba;text-align:center;font-size:13px;font-weight:700}.auth-error{color:#a12b18!important}
</style>
