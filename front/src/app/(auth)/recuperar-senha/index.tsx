import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View, } from 'react-native';
import { Feather, Fontisto, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';

import {
  mensagemDeErro,
  redefinirSenha,
  solicitarRecuperacaoSenha,
} from '@/features/auth/authService';
import { green } from 'react-native-reanimated/lib/typescript/Colors';

function senhaValida(senha: string) {
  const especiais = senha.replace(/[a-zA-Z0-9\s]/g, '').length;
  return (
    senha.length >= 6 &&
    senha.length <= 100 &&
    /[a-z]/.test(senha) &&
    /[A-Z]/.test(senha) &&
    especiais >= 2
  );
}

const webNoOutline =
  Platform.OS === 'web'
    ? ({ outlineStyle: 'none', outlineWidth: 0 } as object)
    : undefined;

type CampoFoco = 'email' | 'senha' | null;

export default function RecuperarSenhaScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [codigo, setCodigo] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [codigoSolicitado, setCodigoSolicitado] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [focoCampo, setFocoCampo] = useState<CampoFoco>(null);
  const [erro, setErro] = useState('');

  async function solicitarCodigo() {
    if (!email.trim()) {
      setErro('Informe o e-mail.');
      return;
    }
    setErro('');
    setCarregando(true);
    try {
      await solicitarRecuperacaoSenha(email);
      setCodigoSolicitado(true);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }

  async function confirmar() {
    if (!codigoSolicitado) {
      await solicitarCodigo();
      return;
    }
    if (!/^[0-9]{6}$/.test(codigo)) {
      setErro('Informe o código de 6 dígitos.');
      return;
    }
    if (!senhaValida(novaSenha)) {
      setErro('A senha deve ter 6 caracteres, letra maiúscula, letra minúscula e 2 caracteres especiais.');
      return;
    }
    if (novaSenha.toLowerCase() === email.trim().toLowerCase()) {
      setErro('A senha não pode ser igual ao e-mail.');
      return;
    }

    setErro('');
    setCarregando(true);
    try {
      await redefinirSenha(email, codigo, novaSenha);
      router.replace('/loginProfessor');
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <LinearGradient
        colors={['#3B0764', '#6B21A8', '#8B5CF6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <View style={styles.logo}>
          <Text style={styles.logoText}>SGAA</Text>
        </View>
        <Text style={styles.subtitle}>Sistema de gerenciamento de Aulas e Agendamentos</Text>

        <View style={styles.tituloContainer}>
          <Text style={styles.titulo}>Recuperação de Senha</Text>
        </View>

          <View style={styles.formContainer}>
            <View
              style={[
                styles.inputContainer,
                focoCampo === 'email' && styles.inputContainerFocused,
              ]}
            >
              <Fontisto
                name="email"
                size={18}
                color={focoCampo === 'email' ? '#6B21A8' : '#9CA3AF'}
              />
              <TextInput
                value={email}
                onChangeText={setEmail}
                onFocus={() => setFocoCampo('email')}
                onBlur={() => setFocoCampo(null)}
                placeholder="E-mail"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
                underlineColorAndroid="transparent"
                style={[styles.input, webNoOutline]}
              />
            </View>

        {codigoSolicitado && (
          <>
            <Text style={styles.label}>Insira o código recebido por e-mail</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="key-outline" size={20} color="#666" />
              <TextInput
                value={codigo}
                onChangeText={(valor) => setCodigo(valor.replace(/[^0-9]/g, '').slice(0, 6))}
                placeholder="Código"
                placeholderTextColor="#666"
                keyboardType="number-pad"
                style={styles.input}
              />
            </View>

            <Pressable style={styles.reenviarContainer} onPress={solicitarCodigo} disabled={carregando}>
              <Text style={[styles.voltarTexto, webNoOutline]}>Reenviar código</Text>
            </Pressable>

            <Text style={styles.label}>Insira sua nova senha</Text>
            <View style={styles.inputContainer}>
              <Feather name="lock" size={20} color="#666" />
              <TextInput
                value={novaSenha}
                onChangeText={setNovaSenha}
                placeholder="Nova senha"
                placeholderTextColor="#666"
                secureTextEntry={!mostrarSenha}
                style={styles.input}
              />
              <View style={styles.separator} />
              <Pressable onPress={() => setMostrarSenha(!mostrarSenha)}>
                <Ionicons
                  name={mostrarSenha ? 'eye-outline' : 'eye-off-outline'}
                  size={20}
                  color="#666"
                />
              </Pressable>
            </View>
          </>
        )}

        {erro ? <Text style={styles.erroTexto}>{erro}</Text> : null}

        <Pressable style={styles.botaoContainer} onPress={confirmar} disabled={carregando}>
          <LinearGradient
            colors={['#963be0', '#AA7BD4']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.botao}
            >
            {carregando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.botaoTexto}>
                {codigoSolicitado ? 'Redefinir senha' : 'Enviar código'}
              </Text>
            )}
          </LinearGradient>
        </Pressable>

        <Pressable style={styles.voltar} onPress={() => router.push('/loginProfessor')}>
          <Text style={[styles.voltarTexto, webNoOutline]}>Voltar para o login</Text>
        </Pressable>
        </View>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  card: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  logo: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
  },
  logoText: { 
    color: '#6B21A8', 
    fontSize: 20, 
    fontWeight: '900',
    letterSpacing: 1
  },
  subtitle: { 
    color: '#E9D5FF',
    fontSize: 13,
    fontWeight: '400',
    textAlign: 'center',
    paddingHorizontal: 12, 
    marginBottom: 24,
  },
  tituloContainer: {
    width: '82%',
    maxWidth: 360,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(243, 234, 245, 0.2)',
  },
  titulo: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  formContainer: { width: '100%', maxWidth: 360, alignSelf: 'center' },
  inputContainer: {
    height: 52,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  inputContainerFocused: {
    borderColor: '#C084FC',
  },
  input: { 
    flex: 1, 
    marginLeft: 14, 
    color: '#222', 
    fontWeight: '600',
  },
  separator: { width: 1 , height: 20, backgroundColor: '#D6D6D6', marginRight: 12 },
  label: {
    width: '100%',
    marginTop: 16,
    marginBottom: 0,
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'left',
  },
  reenviarContainer: { width: '100%', alignItems: 'center', marginTop: 8, marginBottom: 4 },
  erroTexto: { color: '#FCA5A5', fontSize: 13, textAlign: 'center', marginTop: 12, fontWeight: '500' },
  botaoContainer: { width: '100%', justifyContent: 'center', alignItems: 'center', marginTop: 20, alignSelf: 'center' },
  botao: { 
    width: '100%',
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#7E22CE',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  botaoTexto: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  voltar: { marginTop: 16, justifyContent:"center", alignItems:"center" },
  voltarTexto: { color: '#E9D5FF', fontSize: 13, fontWeight: '500' },

});
