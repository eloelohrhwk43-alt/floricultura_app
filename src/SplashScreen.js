import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Animated, ImageBackground, Image, StatusBar } from 'react-native';

export default function SplashScreen({ navigation }) {
  // Controle de opacidade para o efeito de Fade-In (começa invisível)
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 1. Inicia a animação de fade-in
    Animated.timing(fadeAnim, {
      toValue: 1, // Fica 100% visível
      duration: 1500, // Tempo para aparecer (1.5 segundos)
      useNativeDriver: true,
    }).start();

    // 2. Após 3.5 segundos, chama a função para fechar a splash e abre a outra tela
    const timer = setTimeout(() => {
     navigation.replace('CadastroScreen');
    }, 3500);

    return () => clearTimeout(timer);
  }, [fadeAnim, navigation]);

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
      
      {/* Imagem de fundo que ocupa a tela toda com fade-in */}
      <Animated.View style={[styles.animationContainer, { opacity: fadeAnim }]}>
        <ImageBackground
          source={require('../assets/splash.png')}
          style={styles.background}
          resizeMode="cover"
        >
          {/* Logo centralizada por cima do fundo */}
          {/* <Image 
            source={require('../assets/Logo.png')} 
            style={styles.logo}
            resizeMode="contain"
          /> */}
        </ImageBackground>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff0f5', // Cor base combinando com o bege/rosa natural da imagem
  },
  animationContainer: {
    flex: 1,
  },
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
    // Alinha todos os elementos de dentro do background no centro exato da tela
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: '65%', // Ocupará 65% da largura da tela do aparelho (previne que fique enorme ou distorcida)
    height: '40%', // Ocupará até 40% da altura da tela
  },
});