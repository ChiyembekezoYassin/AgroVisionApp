import { Stack, useRouter, usePathname } from 'expo-router';
import { Image, Text, TouchableOpacity, View, Animated, Dimensions, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import "./i18n";
import i18n from './i18n';
import { useTranslation } from 'react-i18next';

export default function RootLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const { t, i18n: i18nHook } = useTranslation();
  const [language, setLanguage] = useState(i18n.language || 'en');
  const [screenWidth, setScreenWidth] = useState(Dimensions.get('window').width);
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const sidebarAnim = useRef(new Animated.Value(-300)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;

  // Update screen width on orientation change
  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setScreenWidth(window.width);
    });
    return () => subscription?.remove();
  }, []);

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    setLanguage(lng);
  };

  // Consider mobile if width is less than 768px
  const isMobile = screenWidth < 768;

  // Sidebar animation functions
  const openSidebar = () => {
    setSidebarVisible(true);
    Animated.parallel([
      Animated.timing(sidebarAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(overlayOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      })
    ]).start();
  };

  const closeSidebar = () => {
    Animated.parallel([
      Animated.timing(sidebarAnim, {
        toValue: -300,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(overlayOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      })
    ]).start(() => {
      setSidebarVisible(false);
    });
  };

  const NavItem = ({ label, icon, route, mobile = false }) => {
    const isActive = pathname === route;
    const underlineAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      Animated.timing(underlineAnim, {
        toValue: isActive ? 1 : 0,
        duration: 250,
        useNativeDriver: false,
      }).start();
    }, [isActive]);

    const underlineWidth = underlineAnim.interpolate({ 
      inputRange: [0, 1], 
      outputRange: ['0%', '100%'] 
    });
    const underlineOpacity = underlineAnim.interpolate({ 
      inputRange: [0, 1], 
      outputRange: [0, 1] 
    });

    if (mobile) {
      // Mobile sidebar nav item
      return (
        <TouchableOpacity
          style={{ 
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 16,
            paddingHorizontal: 20,
            backgroundColor: isActive ? '#f0fdf4' : 'transparent'
          }}
          onPress={() => {
            router.push(route);
            closeSidebar();
          }}
        >
          <Ionicons 
            name={icon} 
            size={24} 
            color={isActive ? '#34d399' : '#374151'} 
          />
          <Text style={{ 
            color: isActive ? '#34d399' : '#374151', 
            fontSize: 16, 
            fontWeight: isActive ? '700' : '600', 
            marginLeft: 16
          }}>
            {label}
          </Text>
          {isActive && (
            <View style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: 4,
              backgroundColor: '#34d399',
              borderTopRightRadius: 2,
              borderBottomRightRadius: 2
            }} />
          )}
        </TouchableOpacity>
      );
    }

    // Desktop nav item (original style)
    return (
      <TouchableOpacity
        style={{ 
          alignItems: 'center', 
          marginHorizontal: 18, 
          paddingBottom: 6
        }}
        onPress={() => router.push(route)}
      >
        <Ionicons 
          name={icon} 
          size={22} 
          color={isActive ? '#34d399' : 'black'} 
        />
        <Text style={{ 
          color: isActive ? '#34d399' : 'black', 
          fontSize: 14, 
          fontWeight: isActive ? '700' : '600', 
          marginTop: 4
        }}>
          {label}
        </Text>
        <Animated.View style={{ 
          height: 3, 
          backgroundColor: '#34d399', 
          marginTop: 4, 
          borderRadius: 2, 
          opacity: underlineOpacity, 
          width: underlineWidth 
        }} />
      </TouchableOpacity>
    );
  };

  const LanguageSelector = ({ mobile = false }) => (
    <TouchableOpacity 
      onPress={() => changeLanguage(language === 'en' ? 'ny' : 'en')} 
      style={{
        padding: mobile ? 16 : 6, 
        borderWidth: 1, 
        borderColor: '#ccc', 
        borderRadius: 6,
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: mobile ? 20 : 0,
        marginVertical: mobile ? 8 : 0,
        backgroundColor: mobile ? '#f9fafb' : 'transparent'
      }}
    >
      <Text style={{ fontSize: mobile ? 16 : 14, fontWeight: mobile ? '600' : '400' }}>
        {language === 'en' ? 'Chichewa' : 'English'}
      </Text>
    </TouchableOpacity>
  );

  // Sidebar Component
  const Sidebar = () => (
    <Modal
      visible={sidebarVisible}
      transparent={true}
      animationType="none"
      onRequestClose={closeSidebar}
    >
      <View style={{ flex: 1, flexDirection: 'row' }}>
        {/* Sidebar */}
        <Animated.View style={{
          width: 300,
          backgroundColor: 'white',
          height: '100%',
          transform: [{ translateX: sidebarAnim }],
          shadowColor: '#000',
          shadowOffset: { width: 2, height: 0 },
          shadowOpacity: 0.25,
          shadowRadius: 10,
          elevation: 10
        }}>
          {/* Sidebar Header */}
          <View style={{ 
            padding: 20, 
            borderBottomWidth: 1, 
            borderBottomColor: '#e5e7eb',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Image 
                source={require('../assets/images/logo2.png')} 
                style={{ width: 40, height: 24, resizeMode: 'contain', marginRight: 12 }} 
              />
              <Text style={{ fontSize: 18, fontWeight: '700', color: '#1f2937' }}>
                AgroVision
              </Text>
            </View>
            <TouchableOpacity onPress={closeSidebar}>
              <Ionicons name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          {/* Navigation Items */}
          <View style={{ flex: 1, paddingTop: 20 }}>
            <NavItem label={t('nav.home')} icon="home-outline" route="/" mobile={true} />
            <NavItem label={t('nav.history')} icon="time-outline" route="/history" mobile={true} />
            <NavItem label={t('nav.predict')} icon="leaf-outline" route="/predict" mobile={true} />
            <NavItem label={t('nav.about')} icon="information-circle-outline" route="/about" mobile={true} />
            <NavItem label={t('nav.help')} icon="help-circle-outline" route="/help" mobile={true} />
          </View>

          {/* Language Selector */}
          <View style={{ 
            borderTopWidth: 1, 
            borderTopColor: '#e5e7eb',
            paddingVertical: 20
          }}>
            <LanguageSelector mobile={true} />
          </View>
        </Animated.View>
        
        {/* Overlay - now covers the right side with smooth opacity */}
        <Animated.View
          style={{ 
            flex: 1, 
            backgroundColor: 'rgba(0,0,0,0.5)',
            opacity: overlayOpacity
          }}
        >
          <TouchableOpacity
            style={{ flex: 1 }}
            onPress={closeSidebar}
            activeOpacity={1}
          />
        </Animated.View>
      </View>
    </Modal>
  );

  return (
    <>
      <Stack
        screenOptions={{
          headerStyle: { 
            backgroundColor: '#f8f8f8ff', 
            height: 100 
          },
          headerTintColor: 'black',
          headerTitle: () => (
            <View style={{ alignItems: 'center' }}>
              <Image 
                source={require('../assets/images/logo2.png')} 
                style={{ 
                  width: 100, 
                  height: 60, 
                  marginLeft: 40, 
                  resizeMode: 'contain' 
                }} 
              />
              <Text style={{ 
                color: 'black', 
                fontSize: 14, 
                marginLeft: 40, 
                fontWeight: '600', 
                marginTop: 4 
              }}>
                AgroVision
              </Text>
            </View>
          ),
          headerRight: () => (
            <View style={{ marginRight: 20 }}>
              {isMobile ? (
                // Mobile: Show only language selector on right
                <LanguageSelector />
              ) : (
                // Desktop: Show original navigation
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <NavItem label={t('nav.home')} icon="home-outline" route="/" />
                  <NavItem label={t('nav.history')} icon="time-outline" route="/history" />
                  <NavItem label={t('nav.predict')} icon="leaf-outline" route="/predict" />
                  <NavItem label={t('nav.about')} icon="information-circle-outline" route="/about" />
                  <NavItem label={t('nav.help')} icon="help-circle-outline" route="/help" />
                  <View style={{ marginLeft: 20 }}>
                    <LanguageSelector />
                  </View>
                </View>
              )}
            </View>
          ),
          headerLeft: () => (
            <View style={{ marginLeft: 20 }}>
              {isMobile ? (
                // Mobile: Show hamburger menu on left
                <TouchableOpacity
                  onPress={openSidebar}
                  style={{ 
                    padding: 8,
                    borderRadius: 6,
                    backgroundColor: '#f3f4f6'
                  }}
                >
                  <Ionicons name="menu" size={24} color="#374151" />
                </TouchableOpacity>
              ) : (
                // Desktop: Empty space
                <View />
              )}
            </View>
          ),
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Home', headerShown: true }} />
        <Stack.Screen name="predict" options={{ title: 'Predict', headerShown: true }} />
        <Stack.Screen name="history" options={{ title: 'History', headerShown: true }} />
        <Stack.Screen name="about" options={{ title: 'About', headerShown: true }} />
        <Stack.Screen name="help" options={{ title: 'Help', headerShown: true }} />
      </Stack>
      
      {/* Sidebar for mobile */}
      {isMobile && <Sidebar />}
    </>
  );
}