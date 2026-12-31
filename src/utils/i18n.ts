export type AppLanguage = 'es' | 'en';

export const LANG_STORAGE_KEY = 'padelnow_lang';

export function parseStoredLanguage(raw: string | null | undefined): AppLanguage | null {
  if (!raw) return null;
  const norm = raw.trim().toLowerCase();
  if (norm === 'es' || norm.startsWith('es-')) return 'es';
  if (norm === 'en' || norm.startsWith('en-')) return 'en';
  return null;
}

export function getInitialLanguage(): AppLanguage {
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = parseStoredLanguage(localStorage.getItem(LANG_STORAGE_KEY));
      if (saved) return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'es';
}

export const TRANSLATIONS = {
  es: {
    // Common
    'common.on': 'ON',
    'common.off': 'OFF',
    'common.all': 'Todos',
    'common.live': 'En vivo',
    'common.upcoming': 'Próximo',
    'common.final': 'Finalizado',
    'common.men': 'Masculino',
    'common.women': 'Femenino',
    'common.allTours': 'Todas',
    'common.signOut': 'Cerrar sesión',
    'common.superAdmin': 'Super Admin',
    'common.authorized': 'Autorizado',
    'common.back': 'Volver',
    'common.retry': 'Reintentar carga',
    'common.clearFilters': 'Limpiar filtros',
    'common.prev': 'Ant',
    'common.next': 'Sig',
    'common.vs': 'vs',
    'common.dismiss': 'Cerrar notificación',
    'common.loadingSession': 'Recuperando sesión...',
    'common.checkingAccess': 'Verificando permisos...',

    // Navigation & Drawer
    'nav.live': 'Live',
    'nav.draw': 'Draw',
    'nav.tournaments': 'Torneos',
    'nav.favorites': 'Favoritos',
    'nav.nowbar': 'Now Bar',
    'nav.alerts': 'Alertas',
    'nav.settings': 'Ajustes',
    'nav.admin': 'Admin',
    'nav.alertsReady': 'Alertas activas',
    'nav.enableAlerts': 'Activar alertas',
    'nav.openMenu': 'Abrir menú lateral',
    'nav.closeMenu': 'Cerrar menú lateral',
    'drawer.sectionTitle': 'Herramientas y ajustes',
    'drawer.nowbarDesc': 'Vista previa y controles flotantes',
    'drawer.alertsDesc': 'Alertas en vivo y notificaciones',
    'drawer.settingsDesc': 'Idioma, tema visual y audio',
    'drawer.adminDesc': 'Autorizar cuentas y accesos',
    'drawer.invite': 'Invitar',
    'drawer.inviteCopied': 'Enlace copiado',
    'drawer.inviteCopyError': 'No se pudo copiar el enlace',
    'drawer.inviteShareTitle': 'PadelPulse · Pádel Profesional en Vivo',
    'drawer.inviteShareText':
      'Únete a PadelPulse para seguir marcadores en vivo y torneos de pádel profesional.',

    // Login & Pending Approval
    'login.privateAccess': 'Acceso privado',
    'login.title': 'Marcadores en vivo y estadísticas de pádel profesional',
    'login.desc':
      'Inicia sesión con tu cuenta de Google para acceder a resultados en tiempo real, calendario del circuito y perfiles de jugadores. Tu sesión permanecerá guardada en este dispositivo.',
    'login.continueGoogle': 'Continuar con Google',
    'login.continueGuest': 'Continuar como invitado',
    'login.guestHint': 'Solo lectura · Explora marcadores, calendario y perfiles sin registro.',
    'login.connecting': 'Conectando con Google...',
    'login.footnote':
      'Las cuentas nuevas quedan pendientes de autorización por el administrador salvo pre-autorización previa.',
    'pending.badgePending': 'Pendiente',
    'pending.badgeRevoked': 'Acceso restringido',
    'pending.title': 'Esperando autorización',
    'pending.descPendingPrefix': 'Tu cuenta',
    'pending.descPendingSuffix':
      'ha sido registrada correctamente y está pendiente de aprobación por el administrador para acceder a los marcadores en vivo, calendario y estadísticas.',
    'pending.descRevokedPrefix': 'Tu cuenta',
    'pending.descRevokedSuffix':
      'no tiene permiso activo en este momento. Cuando el administrador vuelva a autorizarla, entrarás automáticamente a la información de torneos.',
    'pending.realtimeNote':
      'Suscripción en tiempo real activa: accederás automáticamente al aprobarse.',
    'pending.checkStatus': 'Verificar estado',
    'pending.checking': 'Verificando...',

    // Settings
    'settings.subtitle': 'Idioma, pantalla, accesibilidad y preferencias del dispositivo',
    'settings.title': 'Ajustes',
    'settings.languageTitle': 'Idioma de la interfaz',
    'settings.languageDesc': 'Cambia al instante todos los textos de PadelPulse entre español e inglés.',
    'settings.langEs': 'Español',
    'settings.langEn': 'English',
    'settings.langActive': 'Activo',
    'settings.themeTitle': 'Tema visual',
    'settings.themeDesc': 'Alterna entre modo nocturno de bajo brillo y modo día para exteriores.',
    'settings.midnightMode': 'Modo Noche',
    'settings.midnightDesc': 'Superficie oscura optimizada para pistas indoor, noche y pantallas AMOLED.',
    'settings.dayMode': 'Modo Día',
    'settings.dayDesc': 'Alto contraste claro pensado para ver el marcador bajo luz solar directa.',
    'settings.dayModeOn': 'Modo Día: ON',
    'settings.midnightModeOn': 'Modo Noche: ON',
    'settings.bridgeTitle': 'Transmisión y notificaciones',
    'settings.autoLiveTitle': 'Actualización en vivo automática',
    'settings.autoLiveDesc': 'Recibe cambios de marcador punto a punto automáticamente.',
    'settings.nowBarTitle': 'Now Bar flotante y pantalla de bloqueo',
    'settings.nowBarDesc': 'Muestra u oculta la barra flotante de marcador en vivo.',
    'settings.mediaBridgeTitle': 'Controles multimedia Bluetooth (Coche / Reloj)',
    'settings.mediaBridgeDesc':
      'Permite cambiar de pista desde el volante o reloj. Déjalo OFF para ver solo tarjetas deportivas limpias.',
    'settings.notificationsTitle': 'Notificaciones del navegador',
    'settings.statusPrefix': 'Estado:',
    'settings.configure': 'Configurar',
    'settings.openNowBar': 'Abrir vista Now Bar',
    'settings.openAndroidAuto': 'Abrir modo Android Auto',
    'settings.authorizedAccount': 'Cuenta autorizada',

    // Live Scoreboard
    'live.defaultSubtitle': 'Circuito Internacional · Pistas en vivo',
    'live.title': 'Marcador en vivo',
    'live.favoritesOnly': 'Solo favoritos',
    'live.favoritesFilter': 'Filtro favoritos',
    'live.pauseFeed': 'Pausar Live Feed',
    'live.resumeFeed': 'Reanudar Live Feed',
    'live.nowBarOn': 'Now Bar: ON',
    'live.nowBarOff': 'Now Bar: OFF',
    'live.viewStats': 'Ver estadísticas',
    'live.hideStats': 'Ocultar estadísticas',
    'live.pinNowBar': 'Fijar en Now Bar',
    'live.pinned': 'Fijado',

    // Draw / Order of Play
    'draw.title': 'Orden de juego y resultados',
    'draw.allTournaments': 'Todos los torneos',
    'draw.statusAll': 'Todos',
    'draw.statusLive': 'En vivo',
    'draw.statusUpcoming': 'Próximos',
    'draw.statusFinal': 'Finalizados',

    // Tournaments
    'tourn.subtitle': 'Calendario profesional de pádel · Major, P1, P2 y Tour Finals',
    'tourn.title': 'Torneos',
    'tourn.liveCount': 'En curso',
    'tourn.upcomingCount': 'Próximos',
    'tourn.finalCount': 'Finalizados',
    'tourn.searchPlaceholder':
      'Buscar torneo por ciudad, país o nombre (ej. Abu Dhabi, Miami, Madrid)...',
    'tourn.backToList': 'Volver a Torneos',
    'tourn.openDraw': 'Ver cuadro en vivo (Draw)',
    'tourn.loading': 'Cargando calendario profesional de pádel...',
    'tourn.emptyFallback': 'Aún no se pudieron cargar los torneos próximos.',
    'tourn.noMatchesFilter': 'No se encontraron torneos con ese criterio de búsqueda o filtro.',
    'tourn.viewDetail': 'Ver detalle →',
    'tourn.inProgress': 'En curso',
    'tourn.finished': 'Finalizado',
    'tourn.upcoming': 'Próximo',
    'tourn.startsToday': 'Empieza hoy',
    'tourn.startsTomorrow': 'Empieza mañana',
    'tourn.startsInDays': 'Próximo · En {days} días',
    'tourn.venue': 'Sede',
    'tourn.venueTbd': 'Recinto por confirmar',
    'tourn.dates': 'Fechas',
    'tourn.surface': 'Superficie',
    'tourn.categories': 'Categorías',
    'tourn.categoriesValue': 'Masculina y Femenina (Cuadros Principales)',
    'tourn.tickets': 'Entradas',
    'tourn.fipPointsTitle': 'Puntos de Ranking',
    'tourn.menAndWomen': 'Masculino y Femenino',
    'tourn.champions': 'Campeones',
    'tourn.thirdPlace': '3er lugar',
    'tourn.finalists': 'Finalistas',
    'tourn.semifinals': 'Semifinales',
    'tourn.quarterfinals': 'Cuartos',
    'tourn.drawStatusTitle': 'Estado del cuadro y detalles',
    'tourn.drawStatusLabel': 'Estado del cuadro',
    'tourn.drawFinal': 'Cuadro finalizado',
    'tourn.drawLive': 'En juego ahora',
    'tourn.drawUpcoming': 'Por sortear / Próximamente',
    'tourn.modalities': 'Modalidades',
    'tourn.modalitiesValue': 'Main Draw Masculino y Femenino',
    'tourn.prizeMoney': 'Prize Money',
    'tourn.officialBall': 'Pelota del torneo',
    'tourn.keyDatesTitle': 'Fechas clave del cuadro principal',
    'tourn.keyDatesDesc':
      'Los cruces se publicarán tras realizarse el sorteo en sede.',
    'tourn.mainDrawStart': 'Inicio Cuadro Principal',
    'tourn.estSemis': 'Semifinales estimadas',
    'tourn.championshipFinals': 'Finales de Campeonato',
    'tourn.reminderActive': 'Recordatorio activo en Alertas',
    'tourn.enableReminder': 'Activar recordatorio en Alertas',
    'tourn.goAlerts': 'Ir a configurar Alertas',
    'tourn.matchesTitle': 'Partidos y resultados',
    'tourn.matchesSubtitle': 'Marcadores por set y acceso directo al cuadro (Draw).',
    'tourn.loadingMatches': 'Cargando partidos del torneo...',
    'tourn.noMatchesYet':
      'No hay partidos publicados disponibles para este torneo en este momento.',
    'tourn.viewStats': 'Ver Stats',
    'tourn.goDraw': 'Ir a Draw',
    'tourn.season': 'Temporada',
    'tourn.stopSingular': 'parada',
    'tourn.stopPlural': 'paradas',
    'tourn.nextTournamentBadge': 'Próximo torneo',
    'tourn.viewCalendar': 'Ver calendario',
    'tourn.showFewer': 'Ver menos',
    'tourn.allUpcoming': 'Todos los próximos',
    'tourn.upcomingStopsHeader': 'Próximas paradas del circuito',
    'tourn.sortNewest': 'Fecha: Más recientes',
    'tourn.sortOldest': 'Fecha: Más antiguos',

    // Match Stats
    'stats.points': 'Puntos y rachas',
    'stats.service': 'Saque',
    'stats.return': 'Resto',
    'stats.matchScope': 'Partido',
    'stats.title': 'Estadísticas del partido',
    'stats.unavailableFinal':
      'Las estadísticas detalladas no están disponibles para este partido finalizado.',
    'stats.waitingLive':
      'Las estadísticas se mostrarán en vivo cuando se jueguen los primeros puntos.',
    'stats.waitingUpcoming':
      'Las estadísticas se transmitirán en vivo cuando comience el partido en',

    // Favorites
    'fav.subtitle': 'Lista personalizada · Jugadores y torneos',
    'fav.title': 'Favoritos',
    'fav.filterOn': 'Filtro marcador: ON',
    'fav.filterOff': 'Filtrar solo favoritos',
    'fav.openScoreboard': 'Ir al marcador en vivo',
    'fav.savePlayers': 'Guardar jugadores',
    'fav.savedHint': 'guardados · Los partidos de tus jugadores aparecerán en tu feed filtrado.',

    // Alerts
    'alerts.subtitle': 'Canales en tiempo real · Notificaciones push',
    'alerts.title': 'Reglas de alertas e historial',
    'alerts.permissionPrefix': 'Permiso navegador:',
    'alerts.sendTest': 'Enviar alerta de prueba',
    'alerts.frequencyTitle': 'Frecuencia de alertas',
    'alerts.sound': 'Sonido de notificación',
    'alerts.haptic': 'Vibración háptica',
    'alerts.btBridge': 'Puente BT coche/reloj',
    'alerts.followedPairs': 'Parejas seguidas del circuito',
    'alerts.followedPairsDesc':
      'Recibe alertas automáticas cuando jueguen estas parejas, aunque otra pista esté fijada.',
    'alerts.freq.crucial_only.label': 'Solo puntos cruciales',
    'alerts.freq.crucial_only.desc':
      'Break points, puntos de oro, set points, match points y cierre de sets.',
    'alerts.freq.games_sets.label': 'Juegos y sets',
    'alerts.freq.games_sets.desc':
      'Cada juego completado, tie-break, set y punto crucial.',
    'alerts.freq.every_point.label': 'Cada punto en vivo',
    'alerts.freq.every_point.desc':
      'Actualizaciones punto a punto en tiempo real para la pista fijada.',
    'alerts.freq.sets_final.label': 'Solo sets y final',
    'alerts.freq.sets_final.desc':
      'Modo silencioso: avisa únicamente al terminar un set o el partido.',

    // Now Bar Studio & Top Pill
    'nowbar.subtitle': 'Samsung Galaxy S26 Ultra · Tarjeta deportiva y píldora en vivo',
    'nowbar.title': 'Now Bar deportivo y estadísticas',
    'nowbar.pillMode': 'Píldora',
    'nowbar.cardMode': 'Tarjeta y Stats',
    'nowbar.turnedOff': 'Now Bar desactivada',
    'nowbar.enable': 'Activar',
    'nowbar.offBanner': 'Now Bar OFF · Mostrar marcador en vivo',
    'nowbar.turnOff': 'Apagar',
    'nowbar.minimal': 'Minimizar',
    'nowbar.autoCycle': 'Rotación auto',
    'nowbar.pinnedFixed': 'Fijado',
    'nowbar.setupTitle': 'Configuración de tarjeta deportiva en vivo',
    'nowbar.setupDesc':
      'Muestra el marcador en tiempo real, sets y estadísticas (Winners, Break Points, 1er Saque %) con estilo deportivo limpio.',
    'nowbar.step1Title': '01. Instala PadelPulse en la pantalla de inicio',
    'nowbar.step1Desc':
      'Ábrela en Chrome o Samsung Internet e instálala como app independiente para notificaciones persistentes en pantalla de bloqueo.',
    'nowbar.step1Fallback': 'Menú del navegador → Añadir a pantalla de inicio',
    'nowbar.step2Title': '02. Fijar tarjeta de marcador y estadísticas',
    'nowbar.step2Desc':
      'Actualiza una sola notificación deportiva en la pantalla de bloqueo con sets, punto actual y estadísticas en vivo.',
    'nowbar.sendStatsCard': 'Enviar tarjeta de stats',
    'nowbar.step3Title': '03. Controles multimedia Bluetooth (Opcional)',
    'nowbar.step3Desc':
      'Déjalo en OFF para tarjetas deportivas limpias. Actívalo solo si quieres cambiar de pista desde el coche o Galaxy Watch.',
    'nowbar.testCrucialAlert': 'Probar alerta crucial',
    'nowbar.step4Title': '04. Ajuste de tarjetas en One UI',
    'nowbar.step4Desc':
      'En tu Galaxy: Ajustes → Notificaciones → Pantalla de bloqueo → Tarjetas para ver marcador y estadísticas expandidas.',
    'nowbar.showRef': 'Ver referencia técnica Android 16',
    'nowbar.hideRef': 'Ocultar referencia técnica Android 16',
    'nowbar.selectCourtTitle': 'Seleccionar pista fijada en Now Bar',
    'nowbar.selectCourtDesc':
      'El partido fijado se mantiene hasta que elijas otro o actives la rotación automática.',
    'nowbar.autoRotateOn': 'Rotación auto: ON',
    'nowbar.locked': 'Partido fijo',
    'nowbar.noMatchesTitle': 'No hay partidos disponibles para Now Bar',
    'nowbar.noMatchesDesc':
      'Los partidos en vivo o programados del circuito aparecerán aquí cuando estén disponibles.',
    'nowbar.focusMatch': 'Ver partido',
    'nowbar.cardSetup': 'Configurar tarjeta',

    // Admin
    'admin.subtitle': 'Panel exclusivo de Super Administrador',
    'admin.title': 'Control de acceso y usuarios',

    // Player Profile
    'player.back': 'Volver',
    'player.profileHeader': 'Perfil del jugador',
    'player.positionBackhand': 'Revés',
    'player.positionForehand': 'Drive',
    'player.positionUnknown': 'Posición por confirmar',
    'player.handRight': 'Diestro',
    'player.handLeft': 'Zurdo',
    'player.currentPartner': 'Pareja actual',
    'player.addFavorite': 'Añadir a Favoritos',
    'player.inFavorites': 'En Favoritos',
    'player.statsTitle': 'Estadísticas rápidas',
    'player.fipRanking': 'Ranking FIP',
    'player.fipPointsSuffix': 'pts FIP',
    'player.approxFip': 'Aprox. / Temporada actual',
    'player.unrankedLocal': 'Datos locales de partido',
    'player.titlesFinals': 'Títulos / Finales',
    'player.titlesFinalsHint': 'Registro reciente',
    'player.winRate': 'Efectividad',
    'player.recordedInApp': 'registrados',
    'player.noCompletedYet': 'Sin partidos cerrados aún',
    'player.bioTitle': 'Biografía y estilo de juego',
    'player.dynamicProfileNote':
      'Perfil generado dinámicamente a partir de los partidos y resultados disponibles en PadelPulse.',
    'player.historyTitle': 'Historial de juego',
    'player.historySubtitle': 'Ordenado de más reciente a más antiguo combinando partidos en vivo y resultados destacados.',
    'player.noMatchesTitle': 'Sin partidos registrados para este jugador',
    'player.noMatchesDesc': 'Cuando aparezca en el cuadro o marcador en vivo, sus resultados se mostrarán aquí.',
    'player.resultWin': 'Victoria',
    'player.resultLoss': 'Derrota',
    'player.openMatch': 'Ver partido',
    'player.viewProfile': 'Ver perfil',
    'player.equipmentTitle': 'Equipamiento',
    'player.currentRacket': 'Pala actual',
    'player.previousRackets': 'Palas anteriores',
    'player.racketUnavailable': 'Información de pala no disponible',
    'player.racketBrand': 'Marca',
    'player.allSeasons': 'Todas',
    'player.historyLatestRoundNote': '1 registro por torneo (última ronda disputada) · Temporadas 2022–2026.',
    'player.placement.champion': 'Campeón',
    'player.placement.runnerUp': 'Finalista',
    'player.placement.thirdPlace': '3er lugar',
    'player.placement.fourthPlace': '4º lugar',
    'player.placement.semifinals': 'Semifinales',
    'player.placement.quarterfinals': 'Cuartos de final',
    'player.placement.r16': 'Octavos de final',
    'player.placement.r32': 'Dieciseisavos',
    'player.placement.r64': 'Sesentaicuatroavos',
    'player.placement.qualifiers': 'Previa',
    'player.placement.groupStage': 'Fase de grupos',
    'player.placement.inProgress': 'En curso',
    'player.placement.scheduled': 'Programado',

    // Legal & Disclaimer
    'legal.sectionTitle': 'Aviso legal y propiedad intelectual',
    'legal.independentBadge': 'App independiente',
    'legal.disclaimerText':
      'PadelPulse es una plataforma independiente de estadísticas, calendarios y marcadores en tiempo real creada por aficionados al pádel. No está afiliada, patrocinada ni respaldada oficialmente por Premier Padel, la Federación Internacional de Pádel (FIP) ni ninguna marca deportiva. Los nombres de torneos, rankings y modelos de equipamiento se citan únicamente con fines informativos; los avatares de jugadores utilizan exclusivamente monogramas vectoriales con iniciales, sin fotos ni retratos comerciales.',
    'legal.footerLink': 'Aviso legal · Plataforma independiente sin afiliación oficial',
    'legal.privacyLink': 'Política de Privacidad',
    'legal.termsLink': 'Términos de Uso',
    'account.deleteTitle': 'Eliminar cuenta y datos',
    'account.deleteDesc':
      'Elimina permanentemente tu perfil de acceso en Firebase, tu sesión y tus preferencias guardadas en este dispositivo.',
    'account.deleteButton': 'Eliminar mi cuenta',
    'account.deleteConfirmPrompt':
      '¿Confirmas que deseas eliminar permanentemente tu cuenta y datos? Esta acción no se puede deshacer.',
    'account.deleteConfirm': 'Sí, eliminar',
    'account.deleteCancel': 'Cancelar',
    'account.deleting': 'Eliminando...',
    'account.deleteProtectedAdmin':
      'La cuenta de Super Administrador está protegida y no puede eliminarse desde la aplicación.',
    'account.deleteError':
      'No se pudo eliminar la cuenta. Vuelve a iniciar sesión e inténtalo de nuevo.',

    // Guest Mode (Read-only Preview)
    'guest.badge': 'Modo Invitado (Solo lectura)',
    'guest.shortLabel': 'Invitado',
    'guest.readOnlyTag': 'Solo lectura',
    'guest.drawerSubtitle': 'Sesión local de solo lectura',
    'guest.previewBannerText':
      'Modo Vista Previa · Inicia sesión gratis con Google para desbloquear el historial completo (2022–2025), desglose de jugadores y favoritos',
    'guest.previewBannerCta': 'Iniciar sesión',
    'guest.lockedTag': 'Solo miembros',
    'guest.lockedSeasonHint': 'Temporadas 2022–2025 disponibles al iniciar sesión gratis con Google.',
    'guest.playerHistoryLockedTitle': 'Historial histórico (2022–2025) y rondas detalladas',
    'guest.playerHistoryLockedDesc':
      'Consulta cada parada disputada entre 2022 y 2025, la ronda alcanzada, pareja y marcador completo.',
    'guest.playerHistoryUnlockBtn':
      'Inicia sesión gratis con Google para ver el historial completo de torneos y rondas',
    'guest.playerHistory2026Badge': 'Temporada 2026 abierta',
    'guest.playerHistoryLockedCount': '{count} torneos históricos (2022–2025) disponibles al iniciar sesión',
    'guest.settingsTitle': 'Modo Invitado (Solo lectura)',
    'guest.settingsDesc':
      'Estás explorando PadelPulse en modo Vista Previa. Inicia sesión gratis con Google para desbloquear el historial 2022–2025, desglose de jugadores y favoritos.',
    'guest.signInGoogle': 'Iniciar sesión gratis con Google',
    'guest.exitGuest': 'Salir del modo invitado',
    'guest.modalTitle': 'Inicia sesión gratis con Google',
    'guest.modalDesc':
      'Estás navegando en Modo Vista Previa (solo lectura). Inicia sesión gratis con Google para desbloquear el historial completo, favoritos y personalización.',
    'guest.modalFavoritesHint':
      'Guardar jugadores, partidos o torneos en Favoritos requiere iniciar sesión gratis con Google.',
    'guest.modalNotificationsHint':
      'Configurar alertas y notificaciones personalizadas requiere iniciar sesión gratis con Google.',
    'guest.modalNowBarHint':
      'Personalizar el seguimiento en vivo requiere iniciar sesión gratis con Google.',
    'guest.modalHistoryHint':
      'Las temporadas históricas (2022–2025) de torneos se desbloquean al iniciar sesión gratis con Google.',
    'guest.modalPlayerHistoryHint':
      'El historial completo de torneos y rondas por jugador se desbloquea al iniciar sesión gratis con Google.',
    'guest.modalScoreboardHint':
      'Modificar el marcador o el estado del Live Feed requiere una cuenta autorizada.',
    'guest.modalAdminHint':
      'El panel de administración es exclusivo para cuentas autorizadas con permisos.',
    'guest.modalKeepBrowsing': 'Seguir en Vista Previa',
  },
  en: {
    // Common
    'common.on': 'ON',
    'common.off': 'OFF',
    'common.all': 'All',
    'common.live': 'Live',
    'common.upcoming': 'Upcoming',
    'common.final': 'Final',
    'common.men': 'Men',
    'common.women': 'Women',
    'common.allTours': 'All Tours',
    'common.signOut': 'Sign out',
    'common.superAdmin': 'Super Admin',
    'common.authorized': 'Approved',
    'common.back': 'Back',
    'common.retry': 'Retry loading',
    'common.clearFilters': 'Clear filters',
    'common.prev': 'Prev',
    'common.next': 'Next',
    'common.vs': 'vs',
    'common.dismiss': 'Dismiss notification',
    'common.loadingSession': 'Restoring session...',
    'common.checkingAccess': 'Checking access...',

    // Navigation & Drawer
    'nav.live': 'Live',
    'nav.draw': 'Draw',
    'nav.tournaments': 'Tournaments',
    'nav.favorites': 'Favorites',
    'nav.nowbar': 'Now Bar',
    'nav.alerts': 'Alerts',
    'nav.settings': 'Settings',
    'nav.admin': 'Admin',
    'nav.alertsReady': 'Alerts Ready',
    'nav.enableAlerts': 'Enable Alerts',
    'nav.openMenu': 'Open side menu',
    'nav.closeMenu': 'Close side menu',
    'drawer.sectionTitle': 'Tools & Settings',
    'drawer.nowbarDesc': 'Preview and floating score controls',
    'drawer.alertsDesc': 'Live alerts and push notifications',
    'drawer.settingsDesc': 'Language, theme, and audio',
    'drawer.adminDesc': 'Approve accounts and access',
    'drawer.invite': 'Invite',
    'drawer.inviteCopied': 'Link copied',
    'drawer.inviteCopyError': 'Could not copy link',
    'drawer.inviteShareTitle': 'PadelPulse · Live Pro Padel',
    'drawer.inviteShareText':
      'Join PadelPulse to follow live pro padel scores and tournaments.',

    // Login & Pending Approval
    'login.privateAccess': 'Private Access',
    'login.title': 'Live pro padel scores & tour stats',
    'login.desc':
      'Sign in with your Google account to access real-time scores, pro tour calendar, and player stats. Your session stays saved on this device.',
    'login.continueGoogle': 'Continue with Google',
    'login.continueGuest': 'Continue as Guest',
    'login.guestHint': 'Read-only · Browse live scores, tour calendar, and profiles without sign-in.',
    'login.connecting': 'Connecting to Google...',
    'login.footnote':
      'New accounts remain pending approval by the administrator unless pre-authorized.',
    'pending.badgePending': 'Pending',
    'pending.badgeRevoked': 'Restricted',
    'pending.title': 'Waiting for approval',
    'pending.descPendingPrefix': 'Your account',
    'pending.descPendingSuffix':
      'has been registered and is pending approval from the administrator to access live scores, calendar, and tour stats.',
    'pending.descRevokedPrefix': 'Your account',
    'pending.descRevokedSuffix':
      'does not currently have active access. Once the administrator re-authorizes it, you will enter the app automatically.',
    'pending.realtimeNote':
      'Real-time subscription active: you will enter automatically once approved.',
    'pending.checkStatus': 'Check status',
    'pending.checking': 'Checking...',

    // Settings
    'settings.subtitle': 'Language, display, accessibility & device preferences',
    'settings.title': 'Settings',
    'settings.languageTitle': 'Interface language',
    'settings.languageDesc': 'Switch all PadelPulse interface labels instantly between Spanish and English.',
    'settings.langEs': 'Español',
    'settings.langEn': 'English',
    'settings.langActive': 'Active',
    'settings.themeTitle': 'Display Theme',
    'settings.themeDesc': 'Switch between low-glare arena night mode and outdoor daylight legibility.',
    'settings.midnightMode': 'Midnight Mode',
    'settings.midnightDesc': 'Obsidian dark surface optimized for indoor arenas, night sessions, and AMOLED.',
    'settings.dayMode': 'Day Mode',
    'settings.dayDesc': 'High-contrast crisp surface engineered for direct sunlight viewing.',
    'settings.dayModeOn': 'Day Mode: ON',
    'settings.midnightModeOn': 'Midnight Mode: ON',
    'settings.bridgeTitle': 'Live Stream & Notifications',
    'settings.autoLiveTitle': 'Auto Live Ticker',
    'settings.autoLiveDesc': 'Stream real-time point updates automatically.',
    'settings.nowBarTitle': 'Floating & Lock-Screen Now Bar',
    'settings.nowBarDesc': 'Show or hide the floating live score Now Bar.',
    'settings.mediaBridgeTitle': 'Bluetooth Car & Watch Media Bridge (Optional)',
    'settings.mediaBridgeDesc':
      'Enables steering-wheel & Watch skip controls. Keep OFF for clean Sports Score Cards.',
    'settings.notificationsTitle': 'Browser Notifications',
    'settings.statusPrefix': 'Status:',
    'settings.configure': 'Configure',
    'settings.openNowBar': 'Open Now Bar Preview',
    'settings.openAndroidAuto': 'Open Android Auto Mode',
    'settings.authorizedAccount': 'Authorized account',

    // Live Scoreboard
    'live.defaultSubtitle': 'International Tour · Live Courts',
    'live.title': 'Live Centre Court Scoreboard',
    'live.favoritesOnly': 'Favorites Only',
    'live.favoritesFilter': 'Favorites Filter',
    'live.pauseFeed': 'Pause Live Feed',
    'live.resumeFeed': 'Resume Live Feed',
    'live.nowBarOn': 'Now Bar: ON',
    'live.nowBarOff': 'Now Bar: OFF',
    'live.viewStats': 'View Stats',
    'live.hideStats': 'Hide Stats',
    'live.pinNowBar': 'Pin to Now Bar',
    'live.pinned': 'Pinned',

    // Draw / Order of Play
    'draw.title': 'Order of Play & Results',
    'draw.allTournaments': 'All Tournaments',
    'draw.statusAll': 'All',
    'draw.statusLive': 'Live',
    'draw.statusUpcoming': 'Upcoming',
    'draw.statusFinal': 'Final',

    // Tournaments
    'tourn.subtitle': 'Pro Padel Calendar · Major, P1, P2 & Tour Finals',
    'tourn.title': 'Tournaments',
    'tourn.liveCount': 'Live',
    'tourn.upcomingCount': 'Upcoming',
    'tourn.finalCount': 'Finished',
    'tourn.searchPlaceholder':
      'Search by city, country, or name (e.g. Abu Dhabi, Miami, Madrid)...',
    'tourn.backToList': 'Back to Tournaments',
    'tourn.openDraw': 'View Live Draw',
    'tourn.loading': 'Loading pro padel calendar...',
    'tourn.emptyFallback': 'Could not load upcoming tournaments yet.',
    'tourn.noMatchesFilter': 'No tournaments match that search or filter.',
    'tourn.viewDetail': 'View details →',
    'tourn.inProgress': 'In Progress',
    'tourn.finished': 'Finished',
    'tourn.upcoming': 'Upcoming',
    'tourn.startsToday': 'Starts today',
    'tourn.startsTomorrow': 'Starts tomorrow',
    'tourn.startsInDays': 'Upcoming · In {days} days',
    'tourn.venue': 'Venue',
    'tourn.venueTbd': 'Venue TBD',
    'tourn.dates': 'Dates',
    'tourn.surface': 'Surface',
    'tourn.categories': 'Categories',
    'tourn.categoriesValue': "Men's & Women's (Main Draws)",
    'tourn.tickets': 'Tickets',
    'tourn.fipPointsTitle': 'Ranking Points',
    'tourn.menAndWomen': "Men & Women",
    'tourn.champions': 'Champions',
    'tourn.thirdPlace': '3rd Place',
    'tourn.finalists': 'Finalists',
    'tourn.semifinals': 'Semifinals',
    'tourn.quarterfinals': 'Quarterfinals',
    'tourn.drawStatusTitle': 'Draw Status & Details',
    'tourn.drawStatusLabel': 'Draw status',
    'tourn.drawFinal': 'Draw completed',
    'tourn.drawLive': 'In progress now',
    'tourn.drawUpcoming': 'To be drawn / Upcoming',
    'tourn.modalities': 'Draws',
    'tourn.modalitiesValue': "Men's & Women's Main Draw",
    'tourn.prizeMoney': 'Prize Money',
    'tourn.officialBall': 'Tournament ball',
    'tourn.keyDatesTitle': 'Key main draw dates',
    'tourn.keyDatesDesc':
      'Matchups will be published after the on-site draw.',
    'tourn.mainDrawStart': 'Main Draw Start',
    'tourn.estSemis': 'Estimated Semifinals',
    'tourn.championshipFinals': 'Championship Finals',
    'tourn.reminderActive': 'Reminder active in Alerts',
    'tourn.enableReminder': 'Enable reminder in Alerts',
    'tourn.goAlerts': 'Configure Alerts',
    'tourn.matchesTitle': 'Matches & Results',
    'tourn.matchesSubtitle': 'Set scores with direct access to Draw.',
    'tourn.loadingMatches': 'Loading tournament matches...',
    'tourn.noMatchesYet':
      'No published matches are available for this tournament yet.',
    'tourn.viewStats': 'View Stats',
    'tourn.goDraw': 'Go to Draw',
    'tourn.season': 'Season',
    'tourn.stopSingular': 'stop',
    'tourn.stopPlural': 'stops',
    'tourn.nextTournamentBadge': 'Next Tournament',
    'tourn.viewCalendar': 'View Calendar',
    'tourn.showFewer': 'Show Fewer',
    'tourn.allUpcoming': 'All Upcoming',
    'tourn.upcomingStopsHeader': 'Upcoming Pro Tour Stops',
    'tourn.sortNewest': 'Date: Newest first',
    'tourn.sortOldest': 'Date: Oldest first',

    // Match Stats
    'stats.points': 'Points & Streaks',
    'stats.service': 'Service',
    'stats.return': 'Return',
    'stats.matchScope': 'Match',
    'stats.title': 'Match Stats',
    'stats.unavailableFinal':
      'Detailed match statistics are not available for this completed tie.',
    'stats.waitingLive':
      'Match statistics will appear live once the first points are played.',
    'stats.waitingUpcoming':
      'Match statistics will stream live once play begins on',

    // Favorites
    'fav.subtitle': 'Personalized Watchlist · Players & Tournaments',
    'fav.title': 'Favorites',
    'fav.filterOn': 'Scoreboard Filter: ON',
    'fav.filterOff': 'Filter Scoreboard Only',
    'fav.openScoreboard': 'Open Live Scoreboard',
    'fav.savePlayers': 'Save Players',
    'fav.savedHint': 'saved · Matches with any saved player appear in your filtered feed.',

    // Alerts
    'alerts.subtitle': 'Real-Time Push Channels · Notification Engine',
    'alerts.title': 'Notification Rules & Alert Feed',
    'alerts.permissionPrefix': 'Browser Permission:',
    'alerts.sendTest': 'Send Test Notification',
    'alerts.frequencyTitle': 'Alert Trigger Frequency',
    'alerts.sound': 'Notification Sound',
    'alerts.haptic': 'Haptic Vibrate',
    'alerts.btBridge': 'Car/Watch BT Bridge',
    'alerts.followedPairs': 'Followed Pro Tour Pairs',
    'alerts.followedPairsDesc':
      'Receive automatic alerts whenever these pairs play, even if another court is pinned.',
    'alerts.freq.crucial_only.label': 'Crucial Points Only',
    'alerts.freq.crucial_only.desc':
      'Break points, Golden points, Set points, Match points, and Set results.',
    'alerts.freq.games_sets.label': 'Games & Sets',
    'alerts.freq.games_sets.desc':
      'Every completed game, tie-break, set, and crucial point.',
    'alerts.freq.every_point.label': 'Every Live Point',
    'alerts.freq.every_point.desc':
      'Real-time point-by-point updates for the pinned court.',
    'alerts.freq.sets_final.label': 'Set & Match Results',
    'alerts.freq.sets_final.desc':
      'Quiet mode: notify only when a set or match finishes.',

    // Now Bar Studio & Top Pill
    'nowbar.subtitle': 'Samsung Galaxy S26 Ultra · Sports Live Score & Stats Card',
    'nowbar.title': 'Live Sports Now Bar & Stats Card',
    'nowbar.pillMode': 'Score Pill',
    'nowbar.cardMode': 'Score & Stats Card',
    'nowbar.turnedOff': 'Now Bar is turned off',
    'nowbar.enable': 'Enable',
    'nowbar.offBanner': 'Now Bar OFF · Show Live Score & Stats',
    'nowbar.turnOff': 'Turn Off',
    'nowbar.minimal': 'Minimal',
    'nowbar.autoCycle': 'Auto-Cycle',
    'nowbar.pinnedFixed': 'Pinned Fixed',
    'nowbar.setupTitle': 'Google-Style Live Score & Stats Setup',
    'nowbar.setupDesc':
      'Display real-time match scores, set breakdowns, and live padel statistics (Winners, Break Points, 1st Serve %) like a clean sports score card.',
    'nowbar.step1Title': '01. Install PadelPulse to Home Screen',
    'nowbar.step1Desc':
      'Open in Chrome or Samsung Internet and install as a standalone app for persistent lock-screen sports notifications.',
    'nowbar.step1Fallback': 'Browser Menu → Add to Home screen',
    'nowbar.step2Title': '02. Pin Live Score & Stats Notification Card',
    'nowbar.step2Desc':
      'Updates a single sports notification on your lock screen with set score, game point, Winners, Break Points, and 1st Serve %.',
    'nowbar.sendStatsCard': 'Send Live Stats Card',
    'nowbar.step3Title': '03. Bluetooth Car / Watch Media Controls (Optional)',
    'nowbar.step3Desc':
      'Leave OFF for clean sports score cards. Turn ON only if you want car steering-wheel or Watch buttons to cycle courts.',
    'nowbar.testCrucialAlert': 'Test Crucial Alert',
    'nowbar.step4Title': '04. One UI Lock Screen Cards Settings',
    'nowbar.step4Desc':
      'On your Galaxy: Settings → Notifications → Lock screen notifications → Cards to display expanded scores and stats.',
    'nowbar.showRef': 'View Android 16 Sports Live Update Reference',
    'nowbar.hideRef': 'Hide Android 16 Sports Live Update Reference',
    'nowbar.selectCourtTitle': 'Select Court Pinned to Now Bar',
    'nowbar.selectCourtDesc':
      'Pinned matches stay locked until you choose another court or turn on auto-rotate.',
    'nowbar.autoRotateOn': 'Auto-Rotate: ON',
    'nowbar.locked': 'Pinned Match: Locked',
    'nowbar.noMatchesTitle': 'No matches available for Now Bar',
    'nowbar.noMatchesDesc':
      'Scheduled or live pro tour matches will appear here when available.',
    'nowbar.focusMatch': 'Focus Match',
    'nowbar.cardSetup': 'Live Card Setup',

    // Admin
    'admin.subtitle': 'Super Admin Console',
    'admin.title': 'Access Control & Users',

    // Player Profile
    'player.back': 'Back',
    'player.profileHeader': 'Player profile',
    'player.positionBackhand': 'Backhand',
    'player.positionForehand': 'Forehand',
    'player.positionUnknown': 'Position TBD',
    'player.handRight': 'Right-handed',
    'player.handLeft': 'Left-handed',
    'player.currentPartner': 'Current partner',
    'player.addFavorite': 'Add to Favorites',
    'player.inFavorites': 'In Favorites',
    'player.statsTitle': 'Quick stats',
    'player.fipRanking': 'FIP Ranking',
    'player.fipPointsSuffix': 'FIP pts',
    'player.approxFip': 'Approx. / Current season',
    'player.unrankedLocal': 'Match-based profile',
    'player.titlesFinals': 'Titles / Finals',
    'player.titlesFinalsHint': 'Recent record',
    'player.winRate': 'Win Rate',
    'player.recordedInApp': 'recorded',
    'player.noCompletedYet': 'No completed matches yet',
    'player.bioTitle': 'Biography & Playing Style',
    'player.dynamicProfileNote':
      'Profile generated dynamically from live matches and results currently available in PadelPulse.',
    'player.historyTitle': 'Match History',
    'player.historySubtitle': 'Chronological (newest first) combining live app matches and featured results.',
    'player.noMatchesTitle': 'No recorded matches for this player yet',
    'player.noMatchesDesc': 'Matches and results will appear here once they play in the active draw.',
    'player.resultWin': 'Win',
    'player.resultLoss': 'Loss',
    'player.openMatch': 'Open match',
    'player.viewProfile': 'View profile',
    'player.equipmentTitle': 'Equipment',
    'player.currentRacket': 'Current racket',
    'player.previousRackets': 'Previous rackets',
    'player.racketUnavailable': 'Racket info unavailable',
    'player.racketBrand': 'Brand',
    'player.allSeasons': 'All',
    'player.historyLatestRoundNote': '1 record per tournament (latest round played) · Seasons 2022–2026.',
    'player.placement.champion': 'Champion',
    'player.placement.runnerUp': 'Runner-up',
    'player.placement.thirdPlace': '3rd Place',
    'player.placement.fourthPlace': '4th Place',
    'player.placement.semifinals': 'Semifinals',
    'player.placement.quarterfinals': 'Quarterfinals',
    'player.placement.r16': 'Round of 16',
    'player.placement.r32': 'Round of 32',
    'player.placement.r64': 'Round of 64',
    'player.placement.qualifiers': 'Qualifiers',
    'player.placement.groupStage': 'Group Stage',
    'player.placement.inProgress': 'In progress',
    'player.placement.scheduled': 'Scheduled',

    // Legal & Disclaimer
    'legal.sectionTitle': 'Legal Notice & Disclaimer',
    'legal.independentBadge': 'Independent App',
    'legal.disclaimerText':
      'PadelPulse is an independent real-time scoreboard, calendar, and statistics platform built by padel fans. It is not affiliated with, sponsored by, or officially endorsed by Premier Padel, the International Padel Federation (FIP), or any equipment brand. Tournament names, rankings, and equipment model names are provided strictly for informational purposes; player avatars use purely geometric vector initials monograms, with zero third-party photos or commercial likenesses.',
    'legal.footerLink': 'Legal notice · Independent fan-made platform',
    'legal.privacyLink': 'Privacy Policy',
    'legal.termsLink': 'Terms of Use',
    'account.deleteTitle': 'Delete account & data',
    'account.deleteDesc':
      'Permanently delete your Firebase access record, authentication user, and local preferences saved on this device.',
    'account.deleteButton': 'Delete my account',
    'account.deleteConfirmPrompt':
      'Confirm permanent deletion of your account and data? This action cannot be undone.',
    'account.deleteConfirm': 'Yes, delete',
    'account.deleteCancel': 'Cancel',
    'account.deleting': 'Deleting...',
    'account.deleteProtectedAdmin':
      'The Super Admin account is protected and cannot be deleted from inside the app.',
    'account.deleteError':
      'Could not delete the account. Please sign in again and retry.',

    // Guest Mode (Read-only Preview)
    'guest.badge': 'Guest Mode (Read-only)',
    'guest.shortLabel': 'Guest',
    'guest.readOnlyTag': 'Read-only',
    'guest.drawerSubtitle': 'Local read-only session',
    'guest.previewBannerText':
      'Preview Mode · Sign in free with Google to unlock full history (2022–2025), player breakdowns, and favorites',
    'guest.previewBannerCta': 'Sign in',
    'guest.lockedTag': 'Members only',
    'guest.lockedSeasonHint': '2022–2025 seasons unlock when you sign in free with Google.',
    'guest.playerHistoryLockedTitle': 'Historical Breakdown (2022–2025) & Detailed Rounds',
    'guest.playerHistoryLockedDesc':
      'Explore every 2022–2025 tournament stop, round reached, partner, and full set score.',
    'guest.playerHistoryUnlockBtn':
      'Sign in free with Google to view full tournament & round history',
    'guest.playerHistory2026Badge': '2026 Season Open',
    'guest.playerHistoryLockedCount': '{count} historical tournaments (2022–2025) available on sign-in',
    'guest.settingsTitle': 'Guest Mode (Read-only)',
    'guest.settingsDesc':
      'You are browsing PadelPulse in Preview Mode. Sign in free with Google to unlock 2022–2025 history, player breakdowns, and favorites.',
    'guest.signInGoogle': 'Sign in free with Google',
    'guest.exitGuest': 'Exit Guest Mode',
    'guest.modalTitle': 'Sign in free with Google',
    'guest.modalDesc':
      'You are browsing in Preview Mode (read-only). Sign in free with Google to unlock full history, favorites, and customization.',
    'guest.modalFavoritesHint':
      'Saving players, matches, or tournaments to Favorites requires signing in free with Google.',
    'guest.modalNotificationsHint':
      'Configuring alert rules and notification preferences requires signing in free with Google.',
    'guest.modalNowBarHint':
      'Customizing live match tracking requires signing in free with Google.',
    'guest.modalHistoryHint':
      'Historical tournament seasons (2022–2025) unlock when you sign in free with Google.',
    'guest.modalPlayerHistoryHint':
      'Full tournament and round-by-round player history unlocks when you sign in free with Google.',
    'guest.modalScoreboardHint':
      'Updating live scores or stream controls requires an authorized Google account.',
    'guest.modalAdminHint':
      'The admin console is restricted to authorized administrator accounts.',
    'guest.modalKeepBrowsing': 'Continue in Preview Mode',
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.es;

export function translate(
  lang: AppLanguage,
  key: TranslationKey,
  vars?: Record<string, string | number>
): string {
  const dict = TRANSLATIONS[lang] ?? TRANSLATIONS.es;
  let text: string = dict[key] ?? TRANSLATIONS.en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replace(`{${k}}`, String(v));
    }
  }
  return text;
}
