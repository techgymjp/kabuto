// 20言語の文言。{n} には勝ち抜いた数が入る。
export const LANGS = {
ja: { name: '日本語', title: 'カブトムシ\u200b投げ', desc: '角を相手の下へ差し込み、足が浮いた瞬間にはね上げろ！木の幹で戦う、指1本の3Dカブトムシ相撲。',
  loading: '準備中', play: 'はじめる', how: '遊び方', back: 'もどる', again: 'もう一番', home: 'タイトルへ', share: 'シェア', copied: 'コピーしました', saved: '画像を保存し、文をコピーしました', sound: '音', lang: '言語',
  win: '一本！', lose: '投げ返された', early: '早い！', slip: 'あと1本！', letgo: '指を離して！', best: '自己最高', newbest: '自己新記録！',
  s1: '上へなぞって近づき、角を相手の下へ差し込む。', s2: '指を離さず待つ。相手の足が1本ずつ浮いて、光る。', s3: '4本以上浮いたら、上へすばやくはじいて投げる。', s4: '早すぎると角が外れる。待ちすぎると自分の足が浮き、3本で投げ返される。', s5: '先に差し込まれたら、指を離す。幹にしがみついて耐えれば、相手にすきができる。',
  pc: 'パソコンでの操作', pc1: 'マウスは、ボタンを押したまま指と同じように動かす。', pc2: 'キーボードは、↑を押し続けて前進と持ち上げ、スペースではね上げ、↑を離すとしがみつく。',
  shareLose: '投げ返された！ 次は勝つ。',
  streak: '{n}匹抜き', far: '最長', kana: 'カナブン', noko: 'ノコギリクワガタ', big: '大きなカブトムシ', blocked: '開くまで待て！', s6: 'クワガタは、大あごが開いた瞬間に差し込む。閉じているあいだは、はじかれる。', s7: '投げると次の相手が来る。負けるまでに何匹抜けるかを競う。',
  daily: '今日の一番', days: '{n}日連続', next: '次の相手まで', s8: '「今日の一番」は1日1回だけ。みんなが同じ相手と戦い、飛距離を競う。', nogl: 'この端末では3D表示を使えません。別のブラウザか端末でお試しください。' },
en: { name: 'English', title: 'Beetle Toss', desc: 'Slip your horn under, wait for the lift, and toss your rival off the tree! One-finger 3D rhino beetle sumo.',
  loading: 'Loading', play: 'Play', how: 'How to play', back: 'Back', again: 'Again', home: 'Title', share: 'Share', copied: 'Copied', saved: 'Image saved, text copied', sound: 'Sound', lang: 'Language',
  win: 'Tossed!', lose: 'You got tossed', early: 'Too early!', slip: 'One more leg!', letgo: 'Let go!', best: 'Best', newbest: 'New best!',
  s1: 'Swipe up to close in and slip your horn under your rival.', s2: 'Keep holding and wait. Its legs lift off one by one and glow.', s3: 'When 4 or more legs are up, flick up fast to toss it.', s4: 'Too early and your horn slips out. Too late and your own legs lift: at 3, you get tossed.', s5: 'If your rival gets under you first, let go. Cling to the bark and it will leave an opening.',
  pc: 'On a computer', pc1: 'Mouse: hold the button and move just like a finger.', pc2: 'Keyboard: hold ↑ to advance and lift, press Space to toss, release ↑ to cling.',
  shareLose: 'I got tossed off the tree! Next time I win.',
  streak: 'Wins: {n}', far: 'Longest toss', kana: 'Flower Chafer', noko: 'Saw Stag Beetle', big: 'Big Rhino Beetle', blocked: 'Wait for the jaws!', s6: 'Stag beetle: go in the moment its jaws open. While they are shut, you bounce off.', s7: 'Each toss brings the next rival. See how many you can beat before you get tossed.',
  daily: 'Today’s bout', days: 'Days in a row: {n}', next: 'Next rival in', s8: 'Today’s bout: one try a day. Everyone faces the same rival, and the longest toss wins.', nogl: '3D graphics are not available here. Please try another browser or device.' },
es: { name: 'Español', title: 'Lanza Escarabajos', desc: '¡Mete el cuerno por debajo, espera a que se levante y lanza al rival del árbol! Sumo de escarabajos en 3D con un dedo.',
  loading: 'Cargando', play: 'Jugar', how: 'Cómo jugar', back: 'Volver', again: 'Otra vez', home: 'Inicio', share: 'Compartir', copied: 'Copiado', saved: 'Imagen guardada y texto copiado', sound: 'Sonido', lang: 'Idioma',
  win: '¡Lanzado!', lose: 'Te han lanzado', early: '¡Muy pronto!', slip: '¡Una pata más!', letgo: '¡Suelta!', best: 'Récord', newbest: '¡Nuevo récord!',
  s1: 'Desliza hacia arriba para acercarte y meter el cuerno bajo el rival.', s2: 'Mantén el dedo y espera. Sus patas se despegan una a una y brillan.', s3: 'Con 4 patas o más en el aire, da un toque rápido hacia arriba para lanzarlo.', s4: 'Si te adelantas, el cuerno se suelta. Si tardas, se despegan tus patas: con 3, te lanza él.', s5: 'Si el rival se mete primero debajo de ti, suelta el dedo. Aguanta agarrado al tronco y quedará desprotegido.',
  pc: 'En el ordenador', pc1: 'Ratón: mantén pulsado el botón y muévelo como un dedo.', pc2: 'Teclado: mantén ↑ para avanzar y levantar, pulsa Espacio para lanzar y suelta ↑ para agarrarte.',
  shareLose: '¡Me han lanzado del árbol! La próxima gano yo.',
  streak: 'Victorias: {n}', far: 'Mejor lanzamiento', kana: 'Escarabajo verde', noko: 'Ciervo volante', big: 'Gran escarabajo rinoceronte', blocked: '¡Espera a que abra!', s6: 'Ciervo volante: entra justo cuando abra las mandíbulas. Si están cerradas, rebotas.', s7: 'Tras cada lanzamiento llega otro rival. ¿A cuántos vencerás antes de caer?',
  daily: 'Combate del día', days: 'Días seguidos: {n}', next: 'Próximo rival en', s8: 'Combate del día: un intento diario. Todos luchan contra el mismo rival; gana el lanzamiento más largo.', nogl: 'Este dispositivo no puede mostrar gráficos 3D. Prueba con otro navegador o dispositivo.' },
pt: { name: 'Português', title: 'Arremesso de Besouros', desc: 'Encaixe o chifre por baixo, espere levantar e arremesse o rival da árvore! Sumô de besouros em 3D com um dedo.',
  loading: 'Carregando', play: 'Jogar', how: 'Como jogar', back: 'Voltar', again: 'De novo', home: 'Início', share: 'Compartilhar', copied: 'Copiado', saved: 'Imagem salva e texto copiado', sound: 'Som', lang: 'Idioma',
  win: 'Arremessou!', lose: 'Você foi arremessado', early: 'Cedo demais!', slip: 'Só mais uma pata!', letgo: 'Solte!', best: 'Recorde', newbest: 'Novo recorde!',
  s1: 'Deslize para cima para se aproximar e encaixar o chifre sob o rival.', s2: 'Continue segurando e espere. As patas dele se soltam uma a uma e brilham.', s3: 'Com 4 patas ou mais no ar, deslize rápido para cima para arremessar.', s4: 'Cedo demais, o chifre escapa. Tarde demais, suas patas se soltam: com 3, você é arremessado.', s5: 'Se o rival encaixar primeiro, solte o dedo. Agarre-se ao tronco e ele vai abrir a guarda.',
  pc: 'No computador', pc1: 'Mouse: segure o botão e mova como se fosse o dedo.', pc2: 'Teclado: segure ↑ para avançar e levantar, aperte Espaço para arremessar e solte ↑ para se agarrar.',
  shareLose: 'Fui arremessado da árvore! Na próxima eu ganho.',
  streak: 'Vitórias: {n}', far: 'Maior arremesso', kana: 'Besouro verde', noko: 'Besouro-veado', big: 'Grande besouro-rinoceronte', blocked: 'Espere abrir!', s6: 'Besouro-veado: entre assim que ele abrir as mandíbulas. Fechadas, elas rebatem você.', s7: 'A cada arremesso chega outro rival. Quantos você vence antes de cair?',
  daily: 'Luta do dia', days: 'Dias seguidos: {n}', next: 'Próximo rival em', s8: 'Luta do dia: uma tentativa por dia. Todos enfrentam o mesmo rival; vence o arremesso mais longo.', nogl: 'Este aparelho não consegue mostrar gráficos 3D. Tente outro navegador ou aparelho.' },
de: { name: 'Deutsch', title: 'Käferwurf', desc: 'Horn drunterschieben, abwarten und den Gegner vom Baum schleudern! 3D-Käfer-Sumo mit einem Finger.',
  loading: 'Lädt', play: 'Spielen', how: 'Spielanleitung', back: 'Zurück', again: 'Nochmal', home: 'Startseite', share: 'Teilen', copied: 'Kopiert', saved: 'Bild gespeichert, Text kopiert', sound: 'Ton', lang: 'Sprache',
  win: 'Geworfen!', lose: 'Du wurdest geworfen', early: 'Zu früh!', slip: 'Noch ein Bein!', letgo: 'Loslassen!', best: 'Rekord', newbest: 'Neuer Rekord!',
  s1: 'Wische nach oben, um näher zu kommen und das Horn unter den Gegner zu schieben.', s2: 'Halte den Finger und warte. Seine Beine lösen sich eins nach dem anderen und leuchten.', s3: 'Sind 4 oder mehr Beine in der Luft, schnippe schnell nach oben und wirf ihn.', s4: 'Zu früh, und das Horn rutscht ab. Zu spät, und deine Beine lösen sich: Bei 3 wirst du geworfen.', s5: 'Ist der Gegner zuerst unter dir, lass los. Klammere dich an den Stamm, dann gibt er sich eine Blöße.',
  pc: 'Am Computer', pc1: 'Maus: Taste gedrückt halten und wie einen Finger bewegen.', pc2: 'Tastatur: ↑ halten zum Vorrücken und Anheben, Leertaste zum Werfen, ↑ loslassen zum Festklammern.',
  shareLose: 'Ich wurde vom Baum geworfen! Nächstes Mal gewinne ich.',
  streak: 'Siege: {n}', far: 'Weitester Wurf', kana: 'Rosenkäfer', noko: 'Hirschkäfer', big: 'Großer Nashornkäfer', blocked: 'Warte, bis er öffnet!', s6: 'Hirschkäfer: Geh rein, sobald er die Zangen öffnet. Sind sie zu, prallst du ab.', s7: 'Nach jedem Wurf kommt der nächste Gegner. Wie viele schaffst du, bevor du fliegst?',
  daily: 'Kampf des Tages', days: 'Tage in Folge: {n}', next: 'Nächster Gegner in', s8: 'Kampf des Tages: ein Versuch pro Tag. Alle treffen auf denselben Gegner, der weiteste Wurf gewinnt.', nogl: '3D-Grafik ist hier nicht verfügbar. Bitte versuche einen anderen Browser oder ein anderes Gerät.' },
fr: { name: 'Français', title: 'Lancer de Scarabées', desc: 'Glisse ta corne dessous, attends qu’il décolle et projette ton rival hors de l’arbre ! Sumo de scarabées en 3D, à un doigt.',
  loading: 'Chargement', play: 'Jouer', how: 'Comment jouer', back: 'Retour', again: 'Rejouer', home: 'Accueil', share: 'Partager', copied: 'Copié', saved: 'Image enregistrée, texte copié', sound: 'Son', lang: 'Langue',
  win: 'Projeté !', lose: 'Tu as été projeté', early: 'Trop tôt !', slip: 'Encore une patte !', letgo: 'Lâche !', best: 'Record', newbest: 'Nouveau record !',
  s1: 'Glisse vers le haut pour avancer et passer ta corne sous le rival.', s2: 'Garde le doigt posé et attends. Ses pattes décollent une à une et brillent.', s3: 'Dès que 4 pattes ou plus sont en l’air, fais un geste vif vers le haut pour le projeter.', s4: 'Trop tôt, ta corne glisse. Trop tard, tes pattes décollent : à 3, c’est toi qui voles.', s5: 'Si le rival passe dessous en premier, lève le doigt. Accroche-toi au tronc et il se découvrira.',
  pc: 'Sur ordinateur', pc1: 'Souris : garde le bouton enfoncé et bouge comme avec le doigt.', pc2: 'Clavier : maintiens ↑ pour avancer et soulever, appuie sur Espace pour projeter, relâche ↑ pour t’accrocher.',
  shareLose: 'On m’a éjecté de l’arbre ! La prochaine fois, je gagne.',
  streak: 'Victoires : {n}', far: 'Plus long lancer', kana: 'Cétoine', noko: 'Lucane', big: 'Grand scarabée rhinocéros', blocked: 'Attends l’ouverture !', s6: 'Lucane : fonce dès qu’il ouvre ses mandibules. Fermées, elles te repoussent.', s7: 'Après chaque lancer, un nouveau rival arrive. Combien en battras-tu avant de tomber ?',
  daily: 'Combat du jour', days: 'Jours d’affilée : {n}', next: 'Prochain rival dans', s8: 'Combat du jour : un seul essai par jour. Tout le monde affronte le même rival, le plus long lancer gagne.', nogl: 'La 3D n’est pas disponible ici. Essaie un autre navigateur ou appareil.' },
it: { name: 'Italiano', title: 'Lancio dello Scarabeo', desc: 'Infila il corno sotto, aspetta che si sollevi e lancia il rivale giù dall’albero! Sumo di scarabei in 3D con un dito.',
  loading: 'Caricamento', play: 'Gioca', how: 'Come si gioca', back: 'Indietro', again: 'Ancora', home: 'Inizio', share: 'Condividi', copied: 'Copiato', saved: 'Immagine salvata, testo copiato', sound: 'Audio', lang: 'Lingua',
  win: 'Lanciato!', lose: 'Ti ha lanciato', early: 'Troppo presto!', slip: 'Ancora una zampa!', letgo: 'Lascia!', best: 'Record', newbest: 'Nuovo record!',
  s1: 'Scorri verso l’alto per avvicinarti e infilare il corno sotto il rivale.', s2: 'Tieni premuto e aspetta. Le sue zampe si staccano una a una e si illuminano.', s3: 'Con 4 o più zampe in aria, dai un colpo rapido verso l’alto per lanciarlo.', s4: 'Troppo presto e il corno scivola via. Troppo tardi e si staccano le tue zampe: a 3 vieni lanciato.', s5: 'Se il rivale si infila per primo, alza il dito. Resta aggrappato al tronco e si scoprirà.',
  pc: 'Al computer', pc1: 'Mouse: tieni premuto il pulsante e muovilo come un dito.', pc2: 'Tastiera: tieni premuto ↑ per avanzare e sollevare, premi Spazio per lanciare, rilascia ↑ per aggrapparti.',
  shareLose: 'Mi hanno lanciato giù dall’albero! La prossima volta vinco io.',
  streak: 'Vittorie: {n}', far: 'Lancio più lungo', kana: 'Cetonia', noko: 'Cervo volante', big: 'Grande scarabeo rinoceronte', blocked: 'Aspetta che apra!', s6: 'Cervo volante: entra appena apre le mandibole. Se sono chiuse, rimbalzi.', s7: 'Dopo ogni lancio arriva un altro rivale. Quanti ne batterai prima di cadere?',
  daily: 'Sfida del giorno', days: 'Giorni di fila: {n}', next: 'Prossimo rivale tra', s8: 'Sfida del giorno: un tentativo al giorno. Tutti affrontano lo stesso rivale, vince il lancio più lungo.', nogl: 'La grafica 3D non è disponibile qui. Prova con un altro browser o dispositivo.' },
ko: { name: '한국어', title: '장수풍뎅이 던지기', desc: '뿔을 상대 밑으로 밀어 넣고, 발이 뜨는 순간 던져라! 나무줄기에서 벌이는 한 손가락 3D 장수풍뎅이 씨름.',
  loading: '준비 중', play: '시작', how: '게임 방법', back: '뒤로', again: '한 판 더', home: '처음으로', share: '공유', copied: '복사했습니다', saved: '이미지를 저장하고 글을 복사했습니다', sound: '소리', lang: '언어',
  win: '한판승!', lose: '되던져졌다', early: '너무 빨라!', slip: '한 발만 더!', letgo: '손을 떼!', best: '최고 기록', newbest: '최고 기록 경신!',
  s1: '위로 밀어 다가가서 뿔을 상대 밑으로 넣는다.', s2: '손을 떼지 말고 기다린다. 상대의 발이 하나씩 뜨며 빛난다.', s3: '발이 4개 이상 뜨면 위로 빠르게 튕겨 던진다.', s4: '너무 빠르면 뿔이 빠진다. 너무 늦으면 내 발이 뜨고, 3개가 뜨면 되던져진다.', s5: '상대가 먼저 파고들면 손을 뗀다. 나무에 매달려 버티면 상대에게 빈틈이 생긴다.',
  pc: '컴퓨터에서 조작', pc1: '마우스: 버튼을 누른 채 손가락처럼 움직인다.', pc2: '키보드: ↑를 누르고 있으면 전진과 들어 올리기, 스페이스로 던지기, ↑를 떼면 매달리기.',
  shareLose: '되던져졌다! 다음엔 이긴다.',
  streak: '{n}연승', far: '최장 거리', kana: '풍이', noko: '톱사슴벌레', big: '큰 장수풍뎅이', blocked: '벌릴 때까지 기다려!', s6: '사슴벌레는 큰턱을 벌린 순간에 파고든다. 닫혀 있으면 튕겨 나온다.', s7: '던지면 다음 상대가 온다. 질 때까지 몇 마리를 이기는지 겨룬다.',
  daily: '오늘의 한판', days: '{n}일 연속', next: '다음 상대까지', s8: '오늘의 한판은 하루 한 번뿐. 모두가 같은 상대와 싸워 날린 거리를 겨룬다.', nogl: '이 기기에서는 3D 화면을 쓸 수 없습니다. 다른 브라우저나 기기에서 시도해 주세요.' },
'zh-Hant': { name: '繁體中文', title: '獨角仙拋摔', desc: '把角插到對手身下，等牠的腳離開樹幹，一口氣拋出去！單指操作的 3D 獨角仙相撲。',
  loading: '準備中', play: '開始', how: '玩法', back: '返回', again: '再來一場', home: '回標題', share: '分享', copied: '已複製', saved: '已儲存圖片並複製文字', sound: '聲音', lang: '語言',
  win: '拋飛了！', lose: '被反拋了', early: '太早了！', slip: '還差一隻腳！', letgo: '放開手指！', best: '最佳紀錄', newbest: '刷新紀錄！',
  s1: '往上滑動靠近，把角插到對手身下。', s2: '手指按住別放，等待。對手的腳會一隻隻離開並發光。', s3: '有 4 隻以上的腳離開時，快速往上彈，把牠拋出去。', s4: '太早，角會滑脫。太晚，自己的腳會離開，到 3 隻就會被反拋。', s5: '被對手先插進來時，放開手指。緊抓樹幹撐過去，對手就會露出破綻。',
  pc: '電腦操作', pc1: '滑鼠：按住按鍵，像手指一樣移動。', pc2: '鍵盤：按住 ↑ 前進並抬起，按空白鍵拋出，放開 ↑ 緊抓樹幹。',
  shareLose: '我被反拋了！下次一定贏。',
  streak: '{n} 連勝', far: '最遠', kana: '金龜子', noko: '鋸鍬形蟲', big: '大獨角仙', blocked: '等牠張開！', s6: '鍬形蟲：大顎張開的瞬間插進去。閉著的時候會被彈開。', s7: '拋飛後下一個對手就會來。看你落敗前能連勝幾場。',
  daily: '今日一戰', days: '連續 {n} 天', next: '距離下一個對手', s8: '「今日一戰」每天只有一次。大家對上同一個對手，比誰拋得遠。', nogl: '這台裝置無法顯示 3D 畫面。請改用其他瀏覽器或裝置。' },
id: { name: 'Bahasa Indonesia', title: 'Lempar Kumbang', desc: 'Selipkan tanduk ke bawah lawan, tunggu kakinya terangkat, lalu lempar dari pohon! Sumo kumbang 3D dengan satu jari.',
  loading: 'Memuat', play: 'Main', how: 'Cara bermain', back: 'Kembali', again: 'Main lagi', home: 'Beranda', share: 'Bagikan', copied: 'Tersalin', saved: 'Gambar disimpan, teks disalin', sound: 'Suara', lang: 'Bahasa',
  win: 'Terlempar!', lose: 'Kamu terlempar', early: 'Terlalu cepat!', slip: 'Satu kaki lagi!', letgo: 'Lepaskan!', best: 'Rekor', newbest: 'Rekor baru!',
  s1: 'Usap ke atas untuk mendekat dan menyelipkan tanduk ke bawah lawan.', s2: 'Tetap tahan dan tunggu. Kakinya terangkat satu per satu dan menyala.', s3: 'Saat 4 kaki atau lebih terangkat, jentikkan cepat ke atas untuk melempar.', s4: 'Terlalu cepat, tandukmu terlepas. Terlalu lama, kakimu terangkat: jika 3, kamu yang terlempar.', s5: 'Jika lawan menyelip lebih dulu, lepaskan jari. Bertahanlah di batang, lalu lawan akan lengah.',
  pc: 'Di komputer', pc1: 'Mouse: tahan tombol dan gerakkan seperti jari.', pc2: 'Keyboard: tahan ↑ untuk maju dan mengangkat, tekan Spasi untuk melempar, lepaskan ↑ untuk mencengkeram.',
  shareLose: 'Aku terlempar dari pohon! Lain kali aku menang.',
  streak: 'Menang: {n}', far: 'Lemparan terjauh', kana: 'Kumbang hijau', noko: 'Kumbang rusa', big: 'Kumbang badak besar', blocked: 'Tunggu capitnya terbuka!', s6: 'Kumbang rusa: masuklah saat capitnya terbuka. Saat tertutup, kamu terpental.', s7: 'Setiap lemparan mendatangkan lawan baru. Berapa yang bisa kamu kalahkan sebelum terlempar?',
  daily: 'Duel hari ini', days: 'Hari berturut-turut: {n}', next: 'Lawan berikutnya dalam', s8: 'Duel hari ini: satu kali sehari. Semua melawan musuh yang sama, lemparan terjauh menang.', nogl: 'Grafik 3D tidak tersedia di sini. Coba browser atau perangkat lain.' },
ru: { name: 'Русский', title: 'Бросок жука', desc: 'Подсунь рог под соперника, дождись, когда лапы оторвутся, и сбрось его с дерева! 3D-сумо жуков одним пальцем.',
  loading: 'Загрузка', play: 'Играть', how: 'Как играть', back: 'Назад', again: 'Ещё раз', home: 'В начало', share: 'Поделиться', copied: 'Скопировано', saved: 'Картинка сохранена, текст скопирован', sound: 'Звук', lang: 'Язык',
  win: 'Бросок!', lose: 'Тебя сбросили', early: 'Рано!', slip: 'Ещё одна лапа!', letgo: 'Отпусти!', best: 'Рекорд', newbest: 'Новый рекорд!',
  s1: 'Веди пальцем вверх, чтобы подойти и подсунуть рог под соперника.', s2: 'Держи палец и жди. Его лапы отрываются одна за другой и светятся.', s3: 'Когда в воздухе 4 лапы или больше, резко смахни вверх — и бросок.', s4: 'Рано — рог соскользнёт. Поздно — оторвутся твои лапы: на третьей сбросят тебя.', s5: 'Если соперник подсунул рог первым, убери палец. Вцепись в ствол, выдержи — и он откроется.',
  pc: 'На компьютере', pc1: 'Мышь: зажми кнопку и двигай, как пальцем.', pc2: 'Клавиатура: держи ↑, чтобы идти и поднимать, пробел — бросок, отпусти ↑, чтобы вцепиться.',
  shareLose: 'Меня сбросили с дерева! В следующий раз победа за мной.',
  streak: 'Побед: {n}', far: 'Самый дальний бросок', kana: 'Бронзовка', noko: 'Жук-олень', big: 'Большой жук-носорог', blocked: 'Жди, пока раскроет!', s6: 'Жук-олень: атакуй, как только он раскроет челюсти. Пока они сомкнуты, тебя отбросит.', s7: 'После броска приходит новый соперник. Скольких ты одолеешь, пока не сбросят тебя?',
  daily: 'Бой дня', days: 'Дней подряд: {n}', next: 'Следующий соперник через', s8: 'Бой дня: одна попытка в день. У всех один и тот же соперник, побеждает самый дальний бросок.', nogl: 'Здесь недоступна 3D-графика. Попробуй другой браузер или устройство.' },
vi: { name: 'Tiếng Việt', title: 'Ném Bọ Cánh Cứng', desc: 'Luồn sừng xuống dưới, chờ chân đối thủ nhấc lên rồi hất nó khỏi thân cây! Sumo bọ cánh cứng 3D bằng một ngón tay.',
  loading: 'Đang tải', play: 'Chơi', how: 'Cách chơi', back: 'Quay lại', again: 'Chơi lại', home: 'Màn hình chính', share: 'Chia sẻ', copied: 'Đã sao chép', saved: 'Đã lưu ảnh và sao chép lời', sound: 'Âm thanh', lang: 'Ngôn ngữ',
  win: 'Hất văng!', lose: 'Bạn bị hất văng', early: 'Sớm quá!', slip: 'Thêm một chân nữa!', letgo: 'Thả tay!', best: 'Kỷ lục', newbest: 'Kỷ lục mới!',
  s1: 'Vuốt lên để tiến lại gần và luồn sừng xuống dưới đối thủ.', s2: 'Giữ ngón tay và chờ. Chân đối thủ nhấc lên từng chiếc và phát sáng.', s3: 'Khi có từ 4 chân nhấc lên, hất nhanh lên trên để ném.', s4: 'Sớm quá thì sừng bị tuột. Muộn quá thì chân bạn nhấc lên: đủ 3 chân là bạn bị ném.', s5: 'Nếu đối thủ luồn sừng trước, hãy thả tay. Bám chặt thân cây, đối thủ sẽ lộ sơ hở.',
  pc: 'Trên máy tính', pc1: 'Chuột: giữ nút và di chuyển như ngón tay.', pc2: 'Bàn phím: giữ ↑ để tiến và nâng, nhấn Space để ném, thả ↑ để bám chặt.',
  shareLose: 'Tôi bị hất khỏi cây! Lần sau tôi sẽ thắng.',
  streak: 'Thắng: {n}', far: 'Cú ném xa nhất', kana: 'Bọ hung xanh', noko: 'Bọ kẹp kìm', big: 'Bọ kiến vương lớn', blocked: 'Chờ nó mở kìm!', s6: 'Bọ kẹp kìm: lao vào ngay khi nó mở kìm. Khi kìm khép, bạn sẽ bị bật ra.', s7: 'Ném xong sẽ có đối thủ mới. Bạn thắng được bao nhiêu trận trước khi bị ném?',
  daily: 'Trận hôm nay', days: 'Số ngày liên tiếp: {n}', next: 'Đối thủ tiếp theo sau', s8: 'Trận hôm nay: mỗi ngày một lần. Mọi người gặp cùng một đối thủ, ai ném xa nhất thắng.', nogl: 'Thiết bị này không hiển thị được đồ họa 3D. Hãy thử trình duyệt hoặc thiết bị khác.' },
tr: { name: 'Türkçe', title: 'Böcek Fırlatma', desc: 'Boynuzunu altına sok, ayakları kalkana dek bekle ve rakibini ağaçtan fırlat! Tek parmakla 3D böcek sumosu.',
  loading: 'Yükleniyor', play: 'Oyna', how: 'Nasıl oynanır', back: 'Geri', again: 'Tekrar', home: 'Ana ekran', share: 'Paylaş', copied: 'Kopyalandı', saved: 'Resim kaydedildi, metin kopyalandı', sound: 'Ses', lang: 'Dil',
  win: 'Fırlattın!', lose: 'Fırlatıldın', early: 'Çok erken!', slip: 'Bir bacak daha!', letgo: 'Bırak!', best: 'Rekor', newbest: 'Yeni rekor!',
  s1: 'Yukarı kaydırarak yaklaş ve boynuzunu rakibin altına sok.', s2: 'Parmağını çekmeden bekle. Bacakları tek tek kalkar ve parlar.', s3: '4 veya daha fazla bacak kalkınca hızla yukarı savurup fırlat.', s4: 'Erken davranırsan boynuzun kayar. Geç kalırsan kendi bacakların kalkar: 3 olunca fırlatılırsın.', s5: 'Rakip önce altına girerse parmağını çek. Gövdeye tutunup dayanırsan rakip açık verir.',
  pc: 'Bilgisayarda', pc1: 'Fare: düğmeyi basılı tut ve parmak gibi hareket ettir.', pc2: 'Klavye: ilerlemek ve kaldırmak için ↑ tuşunu basılı tut, fırlatmak için Boşluk tuşuna bas, tutunmak için ↑ tuşunu bırak.',
  shareLose: 'Ağaçtan fırlatıldım! Bir dahaki sefere ben kazanacağım.',
  streak: 'Galibiyet: {n}', far: 'En uzun atış', kana: 'Yeşil böcek', noko: 'Geyik böceği', big: 'Büyük gergedan böceği', blocked: 'Açmasını bekle!', s6: 'Geyik böceği: çenesini açtığı anda gir. Kapalıyken geri sekersin.', s7: 'Her atıştan sonra yeni rakip gelir. Fırlatılmadan kaç rakip yenebilirsin?',
  daily: 'Günün maçı', days: 'Üst üste gün: {n}', next: 'Sonraki rakibe kalan', s8: 'Günün maçı: günde tek hak. Herkes aynı rakiple karşılaşır, en uzağa fırlatan kazanır.', nogl: 'Burada 3D grafik kullanılamıyor. Başka bir tarayıcı veya cihaz dene.' },
th: { name: 'ไทย', title: 'เหวี่ยงด้วงกว่าง', desc: 'สอดเขาเข้าใต้ตัวคู่ต่อสู้ รอให้ขาลอย แล้วเหวี่ยงให้หลุดจากต้นไม้! ซูโม่ด้วงกว่าง 3 มิติ เล่นด้วยนิ้วเดียว',
  loading: 'กำลังโหลด', play: 'เริ่มเล่น', how: 'วิธีเล่น', back: 'กลับ', again: 'อีกครั้ง', home: 'หน้าแรก', share: 'แชร์', copied: 'คัดลอกแล้ว', saved: 'บันทึกภาพและคัดลอกข้อความแล้ว', sound: 'เสียง', lang: 'ภาษา',
  win: 'เหวี่ยงสำเร็จ!', lose: 'คุณถูกเหวี่ยง', early: 'เร็วไป!', slip: 'อีกขาเดียว!', letgo: 'ปล่อยนิ้ว!', best: 'สถิติ', newbest: 'สถิติใหม่!',
  s1: 'ปัดขึ้นเพื่อเข้าใกล้ แล้วสอดเขาเข้าใต้ตัวคู่ต่อสู้', s2: 'แตะค้างไว้แล้วรอ ขาของคู่ต่อสู้จะลอยขึ้นทีละข้างและเรืองแสง', s3: 'เมื่อขาลอย 4 ข้างขึ้นไป ให้สะบัดนิ้วขึ้นเร็ว ๆ เพื่อเหวี่ยง', s4: 'เร็วไปเขาจะหลุด ช้าไปขาของเราจะลอยเอง ครบ 3 ข้างเราจะถูกเหวี่ยง', s5: 'ถ้าคู่ต่อสู้สอดเขาก่อน ให้ปล่อยนิ้ว เกาะลำต้นไว้ให้แน่น แล้วคู่ต่อสู้จะเปิดช่องว่าง',
  pc: 'เล่นบนคอมพิวเตอร์', pc1: 'เมาส์: กดปุ่มค้างไว้แล้วขยับเหมือนใช้นิ้ว', pc2: 'คีย์บอร์ด: กด ↑ ค้างเพื่อเดินหน้าและงัด กด Space เพื่อเหวี่ยง ปล่อย ↑ เพื่อเกาะ',
  shareLose: 'ฉันถูกเหวี่ยงตกต้นไม้! คราวหน้าต้องชนะ',
  streak: 'ชนะ {n} ตัว', far: 'เหวี่ยงไกลสุด', kana: 'ด้วงดอกไม้', noko: 'ด้วงคีม', big: 'ด้วงกว่างยักษ์', blocked: 'รอให้อ้าคีมก่อน!', s6: 'ด้วงคีม: เข้าไปทันทีที่มันอ้าคีม ถ้าคีมหุบอยู่จะโดนดีดกลับ', s7: 'เหวี่ยงแล้วคู่ต่อสู้ตัวใหม่จะมา มาดูกันว่าจะชนะได้กี่ตัวก่อนถูกเหวี่ยง',
  daily: 'ศึกประจำวัน', days: 'ต่อเนื่อง {n} วัน', next: 'คู่ต่อสู้ถัดไปในอีก', s8: 'ศึกประจำวันเล่นได้วันละครั้ง ทุกคนเจอคู่ต่อสู้ตัวเดียวกัน แข่งกันว่าใครเหวี่ยงไกลสุด', nogl: 'อุปกรณ์นี้แสดงภาพ 3 มิติไม่ได้ ลองใช้เบราว์เซอร์หรืออุปกรณ์อื่น' },
ar: { name: 'العربية', rtl: 1, title: 'رمي الخنافس', desc: 'أدخل قرنك تحت خصمك، وانتظر حتى ترتفع أرجله، ثم اقذفه عن الشجرة! سومو خنافس ثلاثي الأبعاد بإصبع واحد.',
  loading: 'جارٍ التحميل', play: 'ابدأ', how: 'طريقة اللعب', back: 'رجوع', again: 'مرة أخرى', home: 'الرئيسية', share: 'مشاركة', copied: 'تم النسخ', saved: 'تم حفظ الصورة ونسخ النص', sound: 'الصوت', lang: 'اللغة',
  win: 'رمية رائعة!', lose: 'لقد رماك خصمك', early: 'مبكر جدًا!', slip: 'بقيت رجل واحدة!', letgo: 'ارفع إصبعك!', best: 'أفضل نتيجة', newbest: 'رقم قياسي جديد!',
  s1: 'اسحب إلى الأعلى لتقترب وتُدخل قرنك تحت الخصم.', s2: 'أبقِ إصبعك وانتظر. ترتفع أرجله واحدة تلو الأخرى وتضيء.', s3: 'عندما ترتفع 4 أرجل أو أكثر، انقر بسرعة إلى الأعلى لترميه.', s4: 'إن استعجلت انزلق قرنك، وإن تأخرت ارتفعت أرجلك أنت: عند 3 أرجل يرميك الخصم.', s5: 'إذا سبقك الخصم وأدخل قرنه، ارفع إصبعك. تشبث بالجذع حتى تنكشف ثغرته.',
  pc: 'على الحاسوب', pc1: 'الفأرة: اضغط الزر باستمرار وحرّكها كما تحرّك إصبعك.', pc2: 'لوحة المفاتيح: استمر بالضغط على ↑ للتقدم والرفع، واضغط المسافة للرمي، واترك ↑ للتشبث.',
  shareLose: 'رماني خصمي عن الشجرة! سأفوز في المرة القادمة.',
  streak: 'الانتصارات: {n}', far: 'أبعد رمية', kana: 'الخنفساء الخضراء', noko: 'خنفساء الأيل', big: 'خنفساء وحيد القرن الكبيرة', blocked: 'انتظر حتى يفتح فكيه!', s6: 'خنفساء الأيل: ادخل لحظة يفتح فكيه. إن كانا مغلقين فسترتد.', s7: 'بعد كل رمية يأتي خصم جديد. كم خصمًا ستهزم قبل أن تُرمى؟',
  daily: 'نزال اليوم', days: 'أيام متتالية: {n}', next: 'الخصم التالي بعد', s8: 'نزال اليوم: محاولة واحدة كل يوم. الجميع يواجه الخصم نفسه، والفوز لأبعد رمية.', nogl: 'لا يمكن عرض الرسوم ثلاثية الأبعاد هنا. جرّب متصفحًا أو جهازًا آخر.' },
hi: { name: 'हिन्दी', title: 'बीटल पटक', desc: 'सींग को विरोधी के नीचे घुसाओ, पैर उठने का इंतज़ार करो और उसे पेड़ से उछाल दो! एक उंगली से खेलें 3D बीटल सूमो।',
  loading: 'लोड हो रहा है', play: 'खेलें', how: 'कैसे खेलें', back: 'वापस', again: 'फिर से', home: 'शुरुआती स्क्रीन', share: 'शेयर करें', copied: 'कॉपी हो गया', saved: 'तस्वीर सेव हुई, टेक्स्ट कॉपी हुआ', sound: 'आवाज़', lang: 'भाषा',
  win: 'उछाल दिया!', lose: 'आप उछाल दिए गए', early: 'बहुत जल्दी!', slip: 'बस एक पैर और!', letgo: 'उंगली हटाओ!', best: 'रिकॉर्ड', newbest: 'नया रिकॉर्ड!',
  s1: 'ऊपर स्वाइप करके पास जाएँ और सींग को विरोधी के नीचे घुसाएँ।', s2: 'उंगली दबाए रखें और रुकें। उसके पैर एक-एक करके उठते और चमकते हैं।', s3: '4 या ज़्यादा पैर उठते ही तेज़ी से ऊपर झटका देकर उछाल दें।', s4: 'जल्दी की तो सींग फिसल जाएगा। देर की तो आपके पैर उठेंगे: 3 उठते ही आप उछाल दिए जाएँगे।', s5: 'अगर विरोधी पहले सींग घुसा दे, तो उंगली हटा लें। तने से चिपके रहें, फिर उसे सँभलने में वक़्त लगेगा और आपको मौका मिलेगा।',
  pc: 'कंप्यूटर पर', pc1: 'माउस: बटन दबाए रखें और उंगली की तरह चलाएँ।', pc2: 'कीबोर्ड: आगे बढ़ने और उठाने के लिए ↑ दबाए रखें, उछालने के लिए Space दबाएँ, चिपकने के लिए ↑ छोड़ें।',
  shareLose: 'मुझे पेड़ से उछाल दिया गया! अगली बार जीत मेरी।',
  streak: 'जीत: {n}', far: 'सबसे लंबी उछाल', kana: 'हरा बीटल', noko: 'स्टैग बीटल', big: 'बड़ा राइनो बीटल', blocked: 'जबड़े खुलने दो!', s6: 'स्टैग बीटल: जबड़े खुलते ही अंदर घुसें। बंद हों तो आप टकराकर पीछे हटेंगे।', s7: 'हर उछाल के बाद नया विरोधी आता है। हारने से पहले कितनों को हरा पाएँगे?',
  daily: 'आज का मुकाबला', days: 'लगातार दिन: {n}', next: 'अगला विरोधी', s8: 'आज का मुकाबला: दिन में एक ही मौका। सबका विरोधी एक ही है, जो सबसे दूर उछाले वही जीते।', nogl: 'यहाँ 3D ग्राफ़िक्स नहीं चल सकते। कोई दूसरा ब्राउज़र या डिवाइस आज़माएँ।' },
bn: { name: 'বাংলা', title: 'গুবরে পোকা ছোড়া', desc: 'প্রতিপক্ষের নিচে শিং ঢোকাও, পা ওঠার অপেক্ষা করো, তারপর গাছ থেকে ছুড়ে ফেলো! এক আঙুলে খেলার 3D গুবরে পোকার সুমো।',
  loading: 'লোড হচ্ছে', play: 'খেলো', how: 'কীভাবে খেলবে', back: 'ফিরে যাও', again: 'আবার', home: 'শুরুর পাতা', share: 'শেয়ার', copied: 'কপি হয়েছে', saved: 'ছবি সেভ ও লেখা কপি হয়েছে', sound: 'শব্দ', lang: 'ভাষা',
  win: 'ছুড়ে ফেলেছ!', lose: 'তোমাকেই ছুড়ে ফেলেছে', early: 'খুব তাড়াতাড়ি!', slip: 'আর একটি পা!', letgo: 'আঙুল তোলো!', best: 'রেকর্ড', newbest: 'নতুন রেকর্ড!',
  s1: 'উপরে সোয়াইপ করে কাছে যাও এবং প্রতিপক্ষের নিচে শিং ঢোকাও।', s2: 'আঙুল চেপে রেখে অপেক্ষা করো। ওর পা একটি একটি করে উঠবে আর জ্বলবে।', s3: '৪টি বা তার বেশি পা উঠলে দ্রুত উপরে ঝটকা দিয়ে ছুড়ে ফেলো।', s4: 'তাড়াহুড়ো করলে শিং ফসকে যাবে। দেরি করলে তোমার পা উঠবে: ৩টি উঠলেই তোমাকে ছুড়ে ফেলবে।', s5: 'প্রতিপক্ষ আগে শিং ঢোকালে আঙুল তুলে নাও। গাছ আঁকড়ে টিকে থাকলে তুমি পাল্টা সুযোগ পাবে।',
  pc: 'কম্পিউটারে', pc1: 'মাউস: বোতাম চেপে ধরে আঙুলের মতো নাড়াও।', pc2: 'কিবোর্ড: এগোতে ও তুলতে ↑ চেপে রাখো, ছুড়তে Space চাপো, আঁকড়ে থাকতে ↑ ছেড়ে দাও।',
  shareLose: 'আমাকে গাছ থেকে ছুড়ে ফেলেছে! পরের বার আমিই জিতব।',
  streak: 'জয়: {n}', far: 'সবচেয়ে দূরের ছোড়া', kana: 'সবুজ গুবরে', noko: 'হরিণ-শিং গুবরে', big: 'বড় গন্ডার গুবরে', blocked: 'চোয়াল খোলা পর্যন্ত থামো!', s6: 'হরিণ-শিং গুবরে: চোয়াল খুললেই ঢুকে পড়ো। বন্ধ থাকলে ছিটকে ফিরবে।', s7: 'প্রতিবার ছোড়ার পর নতুন প্রতিপক্ষ আসে। হারার আগে কতজনকে হারাতে পারবে?',
  daily: 'আজকের লড়াই', days: 'টানা দিন: {n}', next: 'পরের প্রতিপক্ষ আসছে', s8: 'আজকের লড়াই: দিনে একবারই সুযোগ। সবার প্রতিপক্ষ একই, যে সবচেয়ে দূরে ছোড়ে সে-ই জেতে।', nogl: 'এখানে 3D গ্রাফিক্স চলছে না। অন্য ব্রাউজার বা ডিভাইসে চেষ্টা করো।' },
ur: { name: 'اردو', rtl: 1, title: 'بھونرا پچھاڑ', desc: 'اپنا سینگ حریف کے نیچے ڈالیں، پاؤں اٹھنے کا انتظار کریں اور اسے درخت سے اچھال دیں! ایک انگلی سے کھیلیں 3D بھونرا سومو۔',
  loading: 'لوڈ ہو رہا ہے', play: 'کھیلیں', how: 'کیسے کھیلیں', back: 'واپس', again: 'دوبارہ', home: 'ابتدائی صفحہ', share: 'شیئر کریں', copied: 'کاپی ہو گیا', saved: 'تصویر محفوظ اور متن کاپی ہو گیا', sound: 'آواز', lang: 'زبان',
  win: 'اچھال دیا!', lose: 'آپ کو اچھال دیا گیا', early: 'بہت جلدی!', slip: 'بس ایک پاؤں اور!', letgo: 'انگلی ہٹائیں!', best: 'ریکارڈ', newbest: 'نیا ریکارڈ!',
  s1: 'اوپر سوائپ کر کے قریب جائیں اور سینگ حریف کے نیچے ڈالیں۔', s2: 'انگلی دبائے رکھیں اور انتظار کریں۔ اس کے پاؤں ایک ایک کر کے اٹھتے اور چمکتے ہیں۔', s3: '4 یا زیادہ پاؤں اٹھ جائیں تو تیزی سے اوپر جھٹکا دے کر اچھال دیں۔', s4: 'جلدی کی تو سینگ پھسل جائے گا۔ دیر کی تو آپ کے پاؤں اٹھیں گے: 3 اٹھتے ہی آپ کو اچھال دیا جائے گا۔', s5: 'اگر حریف پہلے سینگ ڈال دے تو انگلی ہٹا لیں۔ تنے سے چمٹے رہیں، پھر آپ کو جوابی موقع ملے گا۔',
  pc: 'کمپیوٹر پر', pc1: 'ماؤس: بٹن دبائے رکھیں اور انگلی کی طرح حرکت دیں۔', pc2: 'کی بورڈ: آگے بڑھنے اور اٹھانے کے لیے ↑ دبائے رکھیں، اچھالنے کے لیے Space دبائیں، چمٹنے کے لیے ↑ چھوڑ دیں۔',
  shareLose: 'مجھے درخت سے اچھال دیا گیا! اگلی بار جیت میری ہوگی۔',
  streak: 'فتوحات: {n}', far: 'سب سے لمبی اچھال', kana: 'سبز بھونرا', noko: 'بارہ سنگھا بھونرا', big: 'بڑا گینڈا بھونرا', blocked: 'جبڑے کھلنے دیں!', s6: 'بارہ سنگھا بھونرا: جبڑے کھلتے ہی اندر جائیں۔ بند ہوں تو آپ ٹکرا کر پیچھے ہٹیں گے۔', s7: 'ہر اچھال کے بعد نیا حریف آتا ہے۔ ہارنے سے پہلے کتنوں کو ہرا سکتے ہیں؟',
  daily: 'آج کا مقابلہ', days: 'لگاتار دن: {n}', next: 'اگلا حریف', s8: 'آج کا مقابلہ: دن میں صرف ایک موقع۔ سب کا حریف ایک ہی ہے، سب سے دور اچھالنے والا جیتتا ہے۔', nogl: 'یہاں 3D گرافکس دستیاب نہیں۔ کوئی اور براؤزر یا ڈیوائس آزمائیں۔' },
sw: { name: 'Kiswahili', title: 'Rusha Mbawakawa', desc: 'Ingiza pembe chini ya mpinzani, subiri miguu iinuke, kisha mrushe kutoka mtini! Sumo ya mbawakawa ya 3D kwa kidole kimoja.',
  loading: 'Inapakia', play: 'Cheza', how: 'Jinsi ya kucheza', back: 'Rudi', again: 'Tena', home: 'Mwanzo', share: 'Shiriki', copied: 'Imenakiliwa', saved: 'Picha imehifadhiwa, maandishi yamenakiliwa', sound: 'Sauti', lang: 'Lugha',
  win: 'Umemrusha!', lose: 'Umerushwa', early: 'Mapema mno!', slip: 'Bado mguu mmoja!', letgo: 'Achilia!', best: 'Rekodi', newbest: 'Rekodi mpya!',
  s1: 'Telezesha kidole juu ili ukaribie na kuingiza pembe chini ya mpinzani.', s2: 'Endelea kushikilia na usubiri. Miguu yake inainuka mmoja mmoja na kung’aa.', s3: 'Miguu 4 au zaidi ikiinuka, telezesha juu kwa haraka ili umrushe.', s4: 'Ukiwahi, pembe itateleza. Ukichelewa, miguu yako itainuka: ikifika 3, unarushwa wewe.', s5: 'Mpinzani akiingiza pembe kwanza, achilia kidole. Shikilia shina kwa nguvu, naye atakupa nafasi.',
  pc: 'Kwenye kompyuta', pc1: 'Kipanya: shikilia kitufe na ukisogeze kama kidole.', pc2: 'Kibodi: shikilia ↑ kusonga mbele na kuinua, bonyeza Space kurusha, achilia ↑ kushikilia shina.',
  shareLose: 'Nimerushwa kutoka mtini! Wakati ujao nitashinda.',
  streak: 'Ushindi: {n}', far: 'Mrusho mrefu zaidi', kana: 'Mbawakawa wa kijani', noko: 'Mbawakawa wa taya', big: 'Mbawakawa-kifaru mkubwa', blocked: 'Subiri afungue taya!', s6: 'Mbawakawa wa taya: ingia mara tu anapofungua taya. Zikiwa zimefungwa, utarudishwa nyuma.', s7: 'Kila ukirusha, mpinzani mpya anakuja. Utashinda wangapi kabla ya kurushwa?',
  daily: 'Pambano la leo', days: 'Siku mfululizo: {n}', next: 'Mpinzani ajaye baada ya', s8: 'Pambano la leo: jaribio moja kwa siku. Wote wanakutana na mpinzani yuleyule, mrusho wa mbali zaidi hushinda.', nogl: 'Picha za 3D hazipatikani hapa. Jaribu kivinjari au kifaa kingine.' },
ta: { name: 'தமிழ்', title: 'வண்டு வீச்சு', desc: 'கொம்பை எதிரியின் அடியில் நுழைத்து, கால்கள் எழும் வரை காத்திருந்து, மரத்திலிருந்து தூக்கி வீசுங்கள்! ஒரு விரலில் ஆடும் 3D வண்டு சுமோ.',
  loading: 'ஏற்றுகிறது', play: 'விளையாடு', how: 'விளையாடும் முறை', back: 'பின்செல்', again: 'மீண்டும்', home: 'முகப்பு', share: 'பகிர்', copied: 'நகலெடுக்கப்பட்டது', saved: 'படம் சேமிக்கப்பட்டது, உரை நகலெடுக்கப்பட்டது', sound: 'ஒலி', lang: 'மொழி',
  win: 'வீசிவிட்டீர்கள்!', lose: 'நீங்கள் வீசப்பட்டீர்கள்', early: 'மிக சீக்கிரம்!', slip: 'இன்னும் ஒரு கால்!', letgo: 'விரலை எடுங்கள்!', best: 'சாதனை', newbest: 'புதிய சாதனை!',
  s1: 'மேலே தேய்த்து நெருங்கி, கொம்பை எதிரியின் அடியில் நுழையுங்கள்.', s2: 'விரலை எடுக்காமல் காத்திருங்கள். அதன் கால்கள் ஒவ்வொன்றாக எழுந்து ஒளிரும்.', s3: '4 அல்லது அதற்கு மேற்பட்ட கால்கள் எழுந்ததும், வேகமாக மேலே சுண்டி வீசுங்கள்.', s4: 'அவசரப்பட்டால் கொம்பு நழுவும். தாமதித்தால் உங்கள் கால்கள் எழும்: 3 எழுந்தால் நீங்கள் வீசப்படுவீர்கள்.', s5: 'எதிரி முதலில் கொம்பை நுழைத்தால் விரலை எடுங்கள். மரத்தைப் பற்றிக்கொண்டு தாங்கினால், உங்களுக்கு வாய்ப்பு கிடைக்கும்.',
  pc: 'கணினியில்', pc1: 'மவுஸ்: பொத்தானை அழுத்தியபடி விரலைப் போல நகர்த்துங்கள்.', pc2: 'விசைப்பலகை: முன்னேறவும் தூக்கவும் ↑ அழுத்திப் பிடியுங்கள், வீச Space அழுத்துங்கள், பற்றிக்கொள்ள ↑ விடுங்கள்.',
  shareLose: 'என்னை மரத்திலிருந்து வீசிவிட்டது! அடுத்த முறை வெல்வேன்.',
  streak: 'வெற்றிகள்: {n}', far: 'அதிக தூர வீச்சு', kana: 'பச்சை வண்டு', noko: 'கலைமான் வண்டு', big: 'பெரிய காண்டாமிருக வண்டு', blocked: 'தாடை திறக்கும் வரை பொறுங்கள்!', s6: 'கலைமான் வண்டு: தாடை திறந்த உடனே நுழையுங்கள். மூடியிருந்தால் பின்னால் தள்ளப்படுவீர்கள்.', s7: 'ஒவ்வொரு வீச்சுக்குப் பின்னும் புதிய எதிரி வரும். தோற்பதற்கு முன் எத்தனை பேரை வெல்வீர்கள்?',
  daily: 'இன்றைய மோதல்', days: 'தொடர் நாட்கள்: {n}', next: 'அடுத்த எதிரி வர', s8: 'இன்றைய மோதல்: ஒரு நாளுக்கு ஒரே ஒரு முறை. அனைவருக்கும் ஒரே எதிரி, அதிக தூரம் வீசுபவரே வெற்றியாளர்.', nogl: 'இங்கே 3D காட்சி இயங்காது. வேறு உலாவி அல்லது சாதனத்தில் முயலுங்கள்.' },
};

const match = (tag) => {
  if (!tag) return null;
  if (LANGS[tag]) return tag;
  const base = tag.toLowerCase().split('-')[0];
  if (base === 'zh') return 'zh-Hant';
  if (base === 'in') return 'id';
  return LANGS[base] ? base : null;
};
let cur = 'en';
export function detect() {
  let saved; try { saved = localStorage.getItem('kabuto.lang'); } catch {}
  const list = [new URLSearchParams(location.search).get('lang'), saved, ...(navigator.languages || [navigator.language])];
  return list.map(match).find(Boolean) || 'en';
}
export const lang = () => cur;
export const t = (k) => LANGS[cur][k] ?? LANGS.en[k];
export const plainTitle = () => t('title').replace('\u200b', ''); // 改行位置の印を除く
export function meters(m) {
  // 数字は全言語で 0-9 にそろえ、小数点の記号だけ言語に合わせる
  const n = new Intl.NumberFormat(cur, { minimumFractionDigits: 1, maximumFractionDigits: 1, numberingSystem: 'latn' }).format(m);
  return cur === 'ru' ? `${n} м` : ['ja', 'ko', 'zh-Hant'].includes(cur) ? `${n}m` : `${n} m`;
}
export function shortDate(key) {
  return new Intl.DateTimeFormat(cur, { month: 'numeric', day: 'numeric', timeZone: 'UTC', calendar: 'gregory', numberingSystem: 'latn' }).format(new Date(`${key}T00:00:00Z`));
}
export function apply(code, save) {
  cur = match(code) || 'en';
  if (save) try { localStorage.setItem('kabuto.lang', cur); } catch {}
  document.documentElement.lang = cur;
  document.documentElement.dir = LANGS[cur].rtl ? 'rtl' : 'ltr';
  document.title = plainTitle();
  document.querySelector('meta[name=description]').content = t('desc');
  document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t); });
  document.querySelectorAll('[data-label]').forEach((e) => e.setAttribute('aria-label', t(e.dataset.label)));
}
