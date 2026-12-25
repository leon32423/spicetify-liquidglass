(function liquidAI() {
  const S = window.Spicetify;
  if (!S?.Player || !S?.Platform?.History || !document.body) {
    setTimeout(liquidAI, 300);
    return;
  }
  if (document.getElementById("lgai-btn")) return;

  // Spotify's client locale takes precedence over the browser/OS language.
  const keys = ["ask", "find", "settings", "hint", "key", "save", "remove", "cancel", "send",
    "askPlaceholder", "findPlaceholder", "thinking", "searching", "needsKey", "saved",
    "removed", "results", "noResults", "timeout", "aborted", "failed", "network"];
  const labels = {
    en: "Ask|Find song|Settings|Search by title, artist or lyric using Spotify.|Gemini API key|Save|Delete|Cancel|Send|Ask me anything…|Title, artist or lyric…|Thinking…|Searching Spotify…|Enter your Gemini API key first.|Gemini key saved.|Gemini key removed.|Spotify results. Select a song to open it.|No matching Spotify result.|Time limit reached. Try again.|Request cancelled.|Request failed.|Connection failed. Check your internet connection.",
    de: "Fragen|Song finden|Einstellungen|Suche nach Titel, Künstler oder Textzeile mit Spotifys eigener Suche.|Gemini-API-Schlüssel|Speichern|Löschen|Abbrechen|Senden|Frag mich etwas…|Titel, Künstler oder Textzeile…|Denke nach…|Suche in Spotify…|Bitte zuerst deinen Gemini-API-Schlüssel eintragen.|Gemini-Schlüssel gespeichert.|Gemini-Schlüssel entfernt.|Spotify-Suchergebnisse. Tippe auf einen Song, um ihn zu öffnen.|Kein passender Spotify-Treffer gefunden.|Zeitlimit erreicht. Bitte erneut versuchen.|Anfrage abgebrochen.|Die Anfrage ist fehlgeschlagen.|Keine Verbindung. Internetverbindung prüfen.",
    es: "Preguntar|Buscar canción|Ajustes|Busca por título, artista o letra con Spotify.|Clave API de Gemini|Guardar|Eliminar|Cancelar|Enviar|Pregúntame algo…|Título, artista o letra…|Pensando…|Buscando en Spotify…|Introduce primero tu clave API de Gemini.|Clave de Gemini guardada.|Clave de Gemini eliminada.|Resultados de Spotify. Selecciona una canción para abrirla.|No se encontraron resultados coincidentes.|Se agotó el tiempo. Inténtalo de nuevo.|Solicitud cancelada.|La solicitud falló.|Sin conexión. Revisa tu conexión a Internet.",
    fr: "Questions|Trouver un titre|Paramètres|Recherche par titre, artiste ou paroles avec Spotify.|Clé API Gemini|Enregistrer|Supprimer|Annuler|Envoyer|Pose-moi une question…|Titre, artiste ou paroles…|Réflexion…|Recherche sur Spotify…|Saisis d’abord ta clé API Gemini.|Clé Gemini enregistrée.|Clé Gemini supprimée.|Résultats Spotify. Sélectionne un titre pour l’ouvrir.|Aucun résultat correspondant.|Délai dépassé. Réessaie.|Requête annulée.|La requête a échoué.|Connexion impossible. Vérifie ta connexion Internet.",
    pt: "Perguntar|Encontrar música|Configurações|Pesquise por título, artista ou letra no Spotify.|Chave da API Gemini|Salvar|Excluir|Cancelar|Enviar|Pergunte algo…|Título, artista ou letra…|Pensando…|Pesquisando no Spotify…|Insira primeiro sua chave da API Gemini.|Chave Gemini salva.|Chave Gemini removida.|Resultados do Spotify. Selecione uma música para abrir.|Nenhum resultado correspondente.|Tempo esgotado. Tente novamente.|Solicitação cancelada.|A solicitação falhou.|Sem conexão. Verifique a internet.",
    it: "Chiedi|Trova brano|Impostazioni|Cerca per titolo, artista o testo su Spotify.|Chiave API Gemini|Salva|Elimina|Annulla|Invia|Chiedimi qualcosa…|Titolo, artista o testo…|Sto pensando…|Ricerca su Spotify…|Inserisci prima la chiave API Gemini.|Chiave Gemini salvata.|Chiave Gemini rimossa.|Risultati Spotify. Seleziona un brano per aprirlo.|Nessun risultato corrispondente.|Tempo scaduto. Riprova.|Richiesta annullata.|Richiesta non riuscita.|Connessione assente. Controlla Internet.",
    pl: "Zapytaj|Znajdź utwór|Ustawienia|Szukaj według tytułu, wykonawcy lub tekstu w Spotify.|Klucz API Gemini|Zapisz|Usuń|Anuluj|Wyślij|Zapytaj o coś…|Tytuł, wykonawca lub tekst…|Myślę…|Szukam w Spotify…|Najpierw wpisz klucz API Gemini.|Klucz Gemini zapisany.|Klucz Gemini usunięty.|Wyniki Spotify. Wybierz utwór, aby go otworzyć.|Brak pasujących wyników.|Minął limit czasu. Spróbuj ponownie.|Anulowano żądanie.|Żądanie nie powiodło się.|Brak połączenia. Sprawdź internet.",
    ru: "Спросить|Найти песню|Настройки|Поиск по названию, исполнителю или тексту в Spotify.|Ключ API Gemini|Сохранить|Удалить|Отмена|Отправить|Спроси меня…|Название, исполнитель или текст…|Думаю…|Поиск в Spotify…|Сначала введите ключ API Gemini.|Ключ Gemini сохранён.|Ключ Gemini удалён.|Результаты Spotify. Выберите песню, чтобы открыть её.|Подходящих результатов нет.|Время ожидания истекло. Попробуйте снова.|Запрос отменён.|Не удалось выполнить запрос.|Нет соединения. Проверьте интернет.",
    tr: "Sor|Şarkı bul|Ayarlar|Spotify’da başlık, sanatçı veya şarkı sözüyle ara.|Gemini API anahtarı|Kaydet|Sil|İptal|Gönder|Bir şey sor…|Başlık, sanatçı veya söz…|Düşünüyorum…|Spotify’da aranıyor…|Önce Gemini API anahtarını gir.|Gemini anahtarı kaydedildi.|Gemini anahtarı silindi.|Spotify sonuçları. Açmak için bir şarkı seç.|Eşleşen sonuç yok.|Süre doldu. Tekrar dene.|İstek iptal edildi.|İstek başarısız.|Bağlantı yok. İnterneti kontrol et.",
    ja: "質問|曲を探す|設定|Spotifyで曲名、アーティスト、歌詞から検索します。|Gemini APIキー|保存|削除|キャンセル|送信|質問を入力…|曲名、アーティスト、歌詞…|考え中…|Spotifyで検索中…|先にGemini APIキーを入力してください。|キーを保存しました。|キーを削除しました。|Spotifyの検索結果。曲を選択して開きます。|一致する曲がありません。|時間切れです。再試行してください。|リクエストをキャンセルしました。|リクエストに失敗しました。|接続できません。ネット接続を確認してください。",
    ko: "질문|곡 찾기|설정|Spotify에서 제목, 아티스트 또는 가사로 검색합니다.|Gemini API 키|저장|삭제|취소|보내기|질문을 입력하세요…|제목, 아티스트 또는 가사…|생각 중…|Spotify 검색 중…|먼저 Gemini API 키를 입력하세요.|키가 저장되었습니다.|키가 삭제되었습니다.|Spotify 검색 결과입니다. 곡을 선택해 여세요.|일치하는 결과가 없습니다.|시간이 초과되었습니다. 다시 시도하세요.|요청이 취소되었습니다.|요청에 실패했습니다.|연결을 확인하세요.",
    zh: "提问|查找歌曲|设置|使用 Spotify 按歌名、艺人或歌词搜索。|Gemini API 密钥|保存|删除|取消|发送|问我一些问题…|歌名、艺人或歌词…|思考中…|正在搜索 Spotify…|请先输入 Gemini API 密钥。|密钥已保存。|密钥已删除。|Spotify 搜索结果。选择歌曲以打开。|没有匹配的结果。|请求超时，请重试。|请求已取消。|请求失败。|连接失败，请检查网络。",
    nl: "Vragen|Zoek nummer|Instellingen|Zoek op titel, artiest of songtekst via Spotify.|Gemini API-sleutel|Opslaan|Verwijderen|Annuleren|Versturen|Vraag me iets…|Titel, artiest of songtekst…|Even denken…|Zoeken op Spotify…|Vul eerst je Gemini API-sleutel in.|Sleutel opgeslagen.|Sleutel verwijderd.|Spotify-resultaten. Kies een nummer om het te openen.|Geen overeenkomsten.|Tijdslimiet bereikt. Probeer opnieuw.|Verzoek geannuleerd.|Verzoek mislukt.|Geen verbinding. Controleer internet.",
    sv: "Fråga|Hitta låt|Inställningar|Sök efter titel, artist eller låttext i Spotify.|Gemini API-nyckel|Spara|Radera|Avbryt|Skicka|Fråga mig något…|Titel, artist eller låttext…|Tänker…|Söker i Spotify…|Ange först din Gemini API-nyckel.|Nyckeln sparad.|Nyckeln borttagen.|Spotify-resultat. Välj en låt för att öppna den.|Inga matchande resultat.|Tiden gick ut. Försök igen.|Begäran avbruten.|Begäran misslyckades.|Ingen anslutning. Kontrollera internet.",
    da: "Spørg|Find sang|Indstillinger|Søg efter titel, kunstner eller tekst i Spotify.|Gemini API-nøgle|Gem|Slet|Annuller|Send|Spørg mig om noget…|Titel, kunstner eller tekst…|Tænker…|Søger i Spotify…|Indtast først din Gemini API-nøgle.|Nøgle gemt.|Nøgle slettet.|Spotify-resultater. Vælg en sang for at åbne den.|Ingen matchende resultater.|Tidsgrænsen blev nået. Prøv igen.|Anmodning annulleret.|Anmodningen mislykkedes.|Ingen forbindelse. Tjek internettet.",
    fi: "Kysy|Etsi kappale|Asetukset|Hae nimellä, artistilla tai sanoituksella Spotifyssa.|Gemini API -avain|Tallenna|Poista|Peruuta|Lähetä|Kysy jotain…|Nimi, artisti tai sanoitus…|Mietitään…|Haetaan Spotifysta…|Anna ensin Gemini API -avain.|Avain tallennettu.|Avain poistettu.|Spotify-tulokset. Avaa kappale valitsemalla se.|Ei vastaavia tuloksia.|Aika loppui. Yritä uudelleen.|Pyyntö peruttu.|Pyyntö epäonnistui.|Ei yhteyttä. Tarkista internetyhteys.",
    no: "Spør|Finn sang|Innstillinger|Søk etter tittel, artist eller tekst i Spotify.|Gemini API-nøkkel|Lagre|Slett|Avbryt|Send|Spør meg om noe…|Tittel, artist eller tekst…|Tenker…|Søker i Spotify…|Skriv inn Gemini API-nøkkelen først.|Nøkkel lagret.|Nøkkel fjernet.|Spotify-resultater. Velg en sang for å åpne den.|Ingen treff.|Tiden er ute. Prøv igjen.|Forespørsel avbrutt.|Forespørselen mislyktes.|Ingen forbindelse. Sjekk internett.",
    cs: "Zeptat se|Najít skladbu|Nastavení|Hledej podle názvu, interpreta nebo textu ve Spotify.|Klíč Gemini API|Uložit|Smazat|Zrušit|Odeslat|Na něco se zeptej…|Název, interpret nebo text…|Přemýšlím…|Hledám ve Spotify…|Nejprve zadej klíč Gemini API.|Klíč uložen.|Klíč odstraněn.|Výsledky Spotify. Vyber skladbu pro otevření.|Žádné odpovídající výsledky.|Čas vypršel. Zkus to znovu.|Požadavek zrušen.|Požadavek selhal.|Bez připojení. Zkontroluj internet.",
    el: "Ερώτηση|Εύρεση τραγουδιού|Ρυθμίσεις|Αναζήτηση με τίτλο, καλλιτέχνη ή στίχους στο Spotify.|Κλειδί API Gemini|Αποθήκευση|Διαγραφή|Ακύρωση|Αποστολή|Ρώτησέ με κάτι…|Τίτλος, καλλιτέχνης ή στίχοι…|Σκέφτομαι…|Αναζήτηση στο Spotify…|Εισήγαγε πρώτα το κλειδί Gemini API.|Το κλειδί αποθηκεύτηκε.|Το κλειδί αφαιρέθηκε.|Αποτελέσματα Spotify. Επίλεξε τραγούδι για άνοιγμα.|Δεν βρέθηκαν αποτελέσματα.|Έληξε ο χρόνος. Δοκίμασε ξανά.|Το αίτημα ακυρώθηκε.|Το αίτημα απέτυχε.|Χωρίς σύνδεση. Έλεγξε το διαδίκτυο.",
    hu: "Kérdés|Dal keresése|Beállítások|Keresés cím, előadó vagy dalszöveg alapján a Spotifyon.|Gemini API-kulcs|Mentés|Törlés|Mégse|Küldés|Kérdezz valamit…|Cím, előadó vagy dalszöveg…|Gondolkodom…|Keresés a Spotifyon…|Előbb add meg a Gemini API-kulcsot.|Kulcs mentve.|Kulcs törölve.|Spotify-találatok. Válassz egy dalt a megnyitáshoz.|Nincs egyező találat.|Lejárt az idő. Próbáld újra.|Kérés megszakítva.|A kérés sikertelen.|Nincs kapcsolat. Ellenőrizd az internetet.",
    uk: "Запитати|Знайти пісню|Налаштування|Пошук за назвою, виконавцем або текстом у Spotify.|Ключ API Gemini|Зберегти|Видалити|Скасувати|Надіслати|Запитай щось…|Назва, виконавець або текст…|Думаю…|Пошук у Spotify…|Спочатку введи ключ API Gemini.|Ключ збережено.|Ключ видалено.|Результати Spotify. Вибери пісню, щоб відкрити її.|Збігів не знайдено.|Час вичерпано. Спробуй знову.|Запит скасовано.|Запит не вдався.|Немає з’єднання. Перевір інтернет.",
    ro: "Întreabă|Găsește melodie|Setări|Caută după titlu, artist sau versuri în Spotify.|Cheie API Gemini|Salvează|Șterge|Anulează|Trimite|Întreabă-mă ceva…|Titlu, artist sau versuri…|Mă gândesc…|Caut în Spotify…|Introdu mai întâi cheia API Gemini.|Cheie salvată.|Cheie eliminată.|Rezultate Spotify. Alege o melodie pentru a o deschide.|Niciun rezultat potrivit.|Timpul a expirat. Încearcă din nou.|Cerere anulată.|Cererea a eșuat.|Fără conexiune. Verifică internetul.",
    id: "Tanya|Cari lagu|Pengaturan|Cari berdasarkan judul, artis, atau lirik di Spotify.|Kunci API Gemini|Simpan|Hapus|Batal|Kirim|Tanyakan sesuatu…|Judul, artis, atau lirik…|Sedang berpikir…|Mencari di Spotify…|Masukkan kunci API Gemini dahulu.|Kunci disimpan.|Kunci dihapus.|Hasil Spotify. Pilih lagu untuk membukanya.|Tidak ada hasil yang cocok.|Waktu habis. Coba lagi.|Permintaan dibatalkan.|Permintaan gagal.|Tidak terhubung. Periksa internet.",
    vi: "Hỏi|Tìm bài hát|Cài đặt|Tìm theo tên, nghệ sĩ hoặc lời bài hát trên Spotify.|Khóa API Gemini|Lưu|Xóa|Hủy|Gửi|Hỏi tôi điều gì đó…|Tên, nghệ sĩ hoặc lời bài hát…|Đang suy nghĩ…|Đang tìm trên Spotify…|Hãy nhập khóa API Gemini trước.|Đã lưu khóa.|Đã xóa khóa.|Kết quả Spotify. Chọn bài hát để mở.|Không có kết quả phù hợp.|Hết thời gian. Hãy thử lại.|Đã hủy yêu cầu.|Yêu cầu thất bại.|Không có kết nối. Kiểm tra Internet.",
    th: "ถาม|ค้นหาเพลง|การตั้งค่า|ค้นหาด้วยชื่อเพลง ศิลปิน หรือเนื้อเพลงใน Spotify|คีย์ API Gemini|บันทึก|ลบ|ยกเลิก|ส่ง|ถามอะไรสักอย่าง…|ชื่อเพลง ศิลปิน หรือเนื้อเพลง…|กำลังคิด…|กำลังค้นหาใน Spotify…|กรุณาใส่คีย์ API Gemini ก่อน|บันทึกคีย์แล้ว|ลบคีย์แล้ว|ผลการค้นหา Spotify เลือกเพลงเพื่อเปิด|ไม่พบผลลัพธ์|หมดเวลา โปรดลองอีกครั้ง|ยกเลิกคำขอแล้ว|คำขอล้มเหลว|ไม่มีการเชื่อมต่อ โปรดตรวจสอบอินเทอร์เน็ต",
    hi: "पूछें|गाना खोजें|सेटिंग्स|Spotify में शीर्षक, कलाकार या बोल से खोजें।|Gemini API कुंजी|सहेजें|हटाएँ|रद्द करें|भेजें|कुछ पूछें…|शीर्षक, कलाकार या बोल…|सोच रहा है…|Spotify में खोज रहे हैं…|पहले Gemini API कुंजी दर्ज करें।|कुंजी सहेजी गई।|कुंजी हटाई गई।|Spotify परिणाम। खोलने के लिए गाना चुनें।|कोई मेल नहीं मिला।|समय समाप्त। फिर प्रयास करें।|अनुरोध रद्द हुआ।|अनुरोध विफल हुआ।|कनेक्शन नहीं है। इंटरनेट जाँचें।",
    ar: "اسأل|ابحث عن أغنية|الإعدادات|ابحث بالعنوان أو الفنان أو الكلمات في Spotify.|مفتاح Gemini API|حفظ|حذف|إلغاء|إرسال|اسألني شيئًا…|العنوان أو الفنان أو الكلمات…|جارٍ التفكير…|جارٍ البحث في Spotify…|أدخل مفتاح Gemini API أولًا.|تم حفظ المفتاح.|تم حذف المفتاح.|نتائج Spotify. اختر أغنية لفتحها.|لا توجد نتائج مطابقة.|انتهت المهلة. حاول مجددًا.|تم إلغاء الطلب.|فشل الطلب.|لا يوجد اتصال. تحقق من الإنترنت.",
    he: "שאל|מצא שיר|הגדרות|חפש לפי כותרת, אמן או מילים ב-Spotify.|מפתח Gemini API|שמור|מחק|ביטול|שלח|שאל אותי משהו…|כותרת, אמן או מילים…|חושב…|מחפש ב-Spotify…|הזן תחילה מפתח Gemini API.|המפתח נשמר.|המפתח נמחק.|תוצאות Spotify. בחר שיר לפתיחה.|לא נמצאו התאמות.|הזמן עבר. נסה שוב.|הבקשה בוטלה.|הבקשה נכשלה.|אין חיבור. בדוק את האינטרנט.",
    "zh-Hant": "提問|尋找歌曲|設定|使用 Spotify 依歌名、藝人或歌詞搜尋。|Gemini API 金鑰|儲存|刪除|取消|傳送|問我問題…|歌名、藝人或歌詞…|思考中…|正在搜尋 Spotify…|請先輸入 Gemini API 金鑰。|金鑰已儲存。|金鑰已刪除。|Spotify 搜尋結果。選擇歌曲以開啟。|沒有符合的結果。|已逾時，請再試一次。|已取消請求。|請求失敗。|無法連線，請檢查網路。",
    bg: "Попитай|Намери песен|Настройки|Търси по заглавие, изпълнител или текст в Spotify.|Gemini API ключ|Запази|Изтрий|Отказ|Изпрати|Попитай ме нещо…|Заглавие, изпълнител или текст…|Мисля…|Търсене в Spotify…|Първо въведи Gemini API ключ.|Ключът е запазен.|Ключът е премахнат.|Резултати от Spotify. Избери песен.|Няма съвпадения.|Времето изтече. Опитай пак.|Заявката е отменена.|Заявката е неуспешна.|Няма връзка. Провери интернет.",
    hr: "Pitaj|Pronađi pjesmu|Postavke|Pretraži naslov, izvođača ili tekst na Spotifyju.|Gemini API ključ|Spremi|Izbriši|Odustani|Pošalji|Pitaj me nešto…|Naslov, izvođač ili tekst…|Razmišljam…|Pretražujem Spotify…|Prvo unesi Gemini API ključ.|Ključ spremljen.|Ključ uklonjen.|Spotify rezultati. Odaberi pjesmu za otvaranje.|Nema podudaranja.|Vrijeme je isteklo. Pokušaj ponovno.|Zahtjev otkazan.|Zahtjev nije uspio.|Nema veze. Provjeri internet.",
    sk: "Opýtať sa|Nájsť skladbu|Nastavenia|Hľadaj podľa názvu, interpreta alebo textu na Spotify.|Kľúč Gemini API|Uložiť|Odstrániť|Zrušiť|Odoslať|Opýtaj sa ma…|Názov, interpret alebo text…|Premýšľam…|Hľadám na Spotify…|Najprv zadaj kľúč Gemini API.|Kľúč uložený.|Kľúč odstránený.|Výsledky Spotify. Vyber skladbu.|Žiadne zhody.|Čas vypršal. Skús znova.|Požiadavka zrušená.|Požiadavka zlyhala.|Bez pripojenia. Skontroluj internet.",
    sl: "Vprašaj|Najdi skladbo|Nastavitve|Išči po naslovu, izvajalcu ali besedilu na Spotifyju.|Ključ Gemini API|Shrani|Izbriši|Prekliči|Pošlji|Vprašaj me…|Naslov, izvajalec ali besedilo…|Razmišljam…|Iščem na Spotifyju…|Najprej vnesi ključ Gemini API.|Ključ shranjen.|Ključ odstranjen.|Rezultati Spotify. Izberi skladbo.|Ni zadetkov.|Čas je potekel. Poskusi znova.|Zahteva preklicana.|Zahteva ni uspela.|Ni povezave. Preveri internet.",
    lt: "Klausk|Rasti dainą|Nustatymai|Ieškok pagal pavadinimą, atlikėją ar tekstą Spotify.|Gemini API raktas|Išsaugoti|Pašalinti|Atšaukti|Siųsti|Klausk manęs…|Pavadinimas, atlikėjas ar tekstas…|Galvoju…|Ieškoma Spotify…|Pirmiausia įvesk Gemini API raktą.|Raktas išsaugotas.|Raktas pašalintas.|Spotify rezultatai. Pasirink dainą.|Atitikmenų nėra.|Laikas baigėsi. Bandyk dar kartą.|Užklausa atšaukta.|Užklausa nepavyko.|Nėra ryšio. Patikrink internetą.",
    lv: "Jautāt|Meklēt dziesmu|Iestatījumi|Meklē pēc nosaukuma, izpildītāja vai teksta Spotify.|Gemini API atslēga|Saglabāt|Dzēst|Atcelt|Sūtīt|Jautā man…|Nosaukums, izpildītājs vai teksts…|Domāju…|Meklē Spotify…|Vispirms ievadi Gemini API atslēgu.|Atslēga saglabāta.|Atslēga dzēsta.|Spotify rezultāti. Izvēlies dziesmu.|Nav atbilstošu rezultātu.|Laiks beidzies. Mēģini vēlreiz.|Pieprasījums atcelts.|Pieprasījums neizdevās.|Nav savienojuma. Pārbaudi internetu.",
    et: "Küsi|Leia laul|Seaded|Otsi Spotify kaudu pealkirja, esitaja või sõnade järgi.|Gemini API võti|Salvesta|Kustuta|Loobu|Saada|Küsi midagi…|Pealkiri, esitaja või sõnad…|Mõtlen…|Otsin Spotifyst…|Sisesta esmalt Gemini API võti.|Võti salvestatud.|Võti eemaldatud.|Spotify tulemused. Vali laul avamiseks.|Sobivaid vasteid pole.|Aeg sai otsa. Proovi uuesti.|Päring tühistatud.|Päring ebaõnnestus.|Ühendus puudub. Kontrolli internetti.",
    ms: "Tanya|Cari lagu|Tetapan|Cari mengikut tajuk, artis atau lirik di Spotify.|Kunci API Gemini|Simpan|Padam|Batal|Hantar|Tanya saya sesuatu…|Tajuk, artis atau lirik…|Sedang berfikir…|Mencari di Spotify…|Masukkan kunci API Gemini dahulu.|Kunci disimpan.|Kunci dipadam.|Hasil Spotify. Pilih lagu untuk membukanya.|Tiada hasil sepadan.|Masa tamat. Cuba lagi.|Permintaan dibatalkan.|Permintaan gagal.|Tiada sambungan. Semak internet.",
    fil: "Magtanong|Maghanap ng kanta|Mga setting|Maghanap sa Spotify gamit ang pamagat, artist o liriko.|Gemini API key|I-save|Tanggalin|Kanselahin|Ipadala|Magtanong sa akin…|Pamagat, artist o liriko…|Nag-iisip…|Naghahanap sa Spotify…|Ilagay muna ang Gemini API key.|Nai-save ang key.|Natanggal ang key.|Mga resulta sa Spotify. Pumili ng kanta.|Walang tugmang resulta.|Naubos ang oras. Subukan muli.|Kinansela ang kahilingan.|Hindi nagtagumpay ang kahilingan.|Walang koneksyon. Suriin ang internet.",
    ca: "Pregunta|Cerca una cançó|Configuració|Cerca per títol, artista o lletra a Spotify.|Clau API de Gemini|Desa|Elimina|Cancel·la|Envia|Pregunta’m alguna cosa…|Títol, artista o lletra…|Pensant…|Cercant a Spotify…|Introdueix primer la clau API de Gemini.|Clau desada.|Clau eliminada.|Resultats de Spotify. Tria una cançó.|No hi ha resultats coincidents.|Temps esgotat. Torna-ho a provar.|Sol·licitud cancel·lada.|La sol·licitud ha fallat.|Sense connexió. Comprova Internet."
  };
  function locale() {
    let value;
    try { value = S.Locale?.getLocale?.(); } catch {}
    if (!value) value = typeof navigator !== "undefined" ? navigator.language : "en";
    try { return new Intl.Locale(String(value || "en").replace(/_/g, "-")).toString(); }
    catch { return "en"; }
  }
  function t(key) {
    const tag = locale();
    let language = tag.split("-")[0].toLowerCase();
    try { if (language === "zh" && new Intl.Locale(tag).maximize().script === "Hant") language = "zh-Hant"; } catch {}
    const alias = { nb: "no", nn: "no" };
    return (labels[alias[language] || language] || labels.en).split("|")[keys.indexOf(key)] || labels.en.split("|")[keys.indexOf(key)] || key;
  }
  function answerLanguage() {
    const tag = locale();
    try { return new Intl.DisplayNames(["en"], { type: "language", fallback: "none" }).of(tag) || tag; }
    catch { return tag; }
  }
  function searchUnavailable() {
    const messages = {
      de: "Spotify-Suche derzeit nicht verfügbar. Bitte später erneut versuchen.",
      en: "Spotify search is unavailable. Try again later.",
      es: "La búsqueda de Spotify no está disponible. Inténtalo más tarde.",
      fr: "La recherche Spotify est indisponible. Réessaie plus tard."
    };
    return messages[locale().split("-")[0]] || t("failed");
  }

  // Diese beiden Werte setzt das Setup nur auf diesem Computer.
  const SETUP_KEY = /*LIQUIDGLASS_SETUP_KEY*/ "";
  const SETUP_ID = /*LIQUIDGLASS_SETUP_ID*/ "default";
  const LEGACY_KEY = "liquidAI:geminiKey";
  const preference = "liquidglass.ai.key.v2." + SETUP_ID;
  let sessionKey = null;
  function getKey() {
    if (sessionKey !== null) return sessionKey;
    try {
      const saved = localStorage.getItem(preference);
      if (saved !== null) return saved;
      return SETUP_KEY || localStorage.getItem(LEGACY_KEY) || "";
    } catch { return SETUP_KEY || ""; }
  }
  function saveKey(value) {
    sessionKey = value;
    try { localStorage.setItem(preference, value); } catch {}
  }

  const css = document.createElement("style");
  css.textContent = `
    #lgai-btn,#lgai{position:fixed;right:20px;z-index:9000;color:var(--spice-text,#fff);box-shadow:inset 0 1px 0 #ffffff30,0 12px 32px #0006}
    #lgai-btn{bottom:116px;width:52px;height:52px;border-radius:50%;border:0;cursor:pointer;font-size:22px;background:linear-gradient(135deg,var(--lg-accent,#0a84ff),var(--lg-accent2,#af52de));color:white}
    #lgai{bottom:178px;width:min(380px,calc(100vw - 40px));height:min(520px,calc(100vh - 260px));display:none;flex-direction:column;gap:10px;padding:14px;box-sizing:border-box;border-radius:22px;background:rgba(var(--spice-rgb-main-elevated,28,29,36),.96);backdrop-filter:blur(20px)}
    #lgai.open{display:flex;animation:lgai-in .22s ease-out}
    #lgai .row{display:flex;gap:8px;align-items:center}
    #lgai button,#lgai input{border:0;border-radius:12px;padding:9px 12px;font:inherit;color:inherit;background:rgba(255,255,255,.10)}
    #lgai button{cursor:pointer;flex:none}
    #lgai button.on{background:var(--spice-button,#0a84ff);color:white}
    #lgai button:disabled{opacity:.5;cursor:default}
    #lgai input{flex:1;min-width:0}
    #lgai .log{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:8px;user-select:text}
    #lgai .msg{padding:10px 12px;border-radius:14px;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.4;background:rgba(255,255,255,.07);flex:none}
    #lgai .me{align-self:flex-end;background:rgba(10,132,255,.25)}
    #lgai .status{font-size:12px;opacity:.8}
    #lgai [hidden]{display:none!important}
    @keyframes lgai-in{from{opacity:0;transform:translateY(10px) scale(.98)}}
    @media(prefers-reduced-motion:reduce){#lgai{animation:none!important}}
  `;
  document.head.append(css);
  const button = document.createElement("button");
  button.id = "lgai-btn";
  button.textContent = "✦";
  button.title = "LiquidGlass AI";
  const panel = document.createElement("div");
  panel.id = "lgai";
  panel.innerHTML = `
    <div class="row"><button data-mode="ask" class="on"></button><button data-mode="find"></button><button data-settings>⚙</button></div>
    <div class="status" data-find-hint hidden></div>
    <div class="log" role="log" aria-live="polite"></div>
    <div class="row" data-settings-row hidden><input data-key type="password"><button data-save></button><button data-clear></button></div>
    <div class="row"><span class="status" data-status role="status"></span><button data-cancel hidden></button></div>
    <div class="row"><input data-prompt><button data-send>➤</button></div>`;
  document.body.append(button, panel);
  const $ = (s) => panel.querySelector(s);
  const log = $(".log"), input = $("[data-prompt]"), status = $("[data-status]");
  let mode = "ask", current = null, history = [];
  function refreshLabels() {
    panel.lang = locale();
    panel.dir = /^(ar|he|fa|ur)(-|$)/i.test(panel.lang) ? "rtl" : "ltr";
    $('[data-mode="ask"]').textContent = t("ask");
    $('[data-mode="find"]').textContent = t("find");
    $("[data-find-hint]").textContent = t("hint");
    $("[data-settings]").title = t("settings");
    $("[data-settings]").setAttribute?.("aria-label", t("settings"));
    $("[data-key]").placeholder = t("key");
    $("[data-save]").textContent = t("save");
    $("[data-clear]").textContent = t("remove");
    $("[data-cancel]").textContent = t("cancel");
    $("[data-send]").setAttribute?.("aria-label", t("send"));
    input.placeholder = t(mode === "ask" ? "askPlaceholder" : "findPlaceholder");
  }
  refreshLabels();

  function add(text, cls = "") {
    const el = document.createElement("div");
    el.className = "msg " + cls;
    el.textContent = text;
    log.append(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }
  function settings(open) {
    $("[data-settings-row]").hidden = !open;
    $("[data-key]").value = "";
    if (open) $("[data-key]").focus();
  }
  function messageFor(statusCode) {
    const language = locale().split("-")[0];
    const details = {
      de: ["Google hat die Anfrage abgelehnt. Bitte Gemini-Schlüssel und API-Freigabe prüfen.", "Das Gemini-Limit ist erreicht. Bitte später erneut versuchen.", "Gemini ist gerade nicht verfügbar. Bitte später erneut versuchen."],
      en: ["Google rejected the request. Check your Gemini key and API access.", "Gemini rate limit reached. Try again later.", "Gemini is unavailable. Try again later."],
      es: ["Google rechazó la solicitud. Revisa la clave y el acceso a la API de Gemini.", "Se alcanzó el límite de Gemini. Inténtalo más tarde.", "Gemini no está disponible. Inténtalo más tarde."],
      fr: ["Google a refusé la requête. Vérifie la clé et l’accès à l’API Gemini.", "Limite Gemini atteinte. Réessaie plus tard.", "Gemini est indisponible. Réessaie plus tard."]
    };
    const index = [400, 401, 403].includes(statusCode) ? 0 : statusCode === 429 ? 1 : statusCode >= 500 ? 2 : -1;
    return index >= 0 && details[language] ? details[language][index] : t("failed") + " (" + statusCode + ")";
  }
  async function generate(contents, instruction, json, signal) {
    const body = JSON.stringify({
      systemInstruction: { parts: [{ text: instruction }] },
      contents,
      generationConfig: { maxOutputTokens: 1024, ...(json ? { responseMimeType: "application/json" } : {}) }
    });
    const models = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];
    for (let i = 0; i < models.length; i++) {
      const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + models[i] + ":generateContent", {
        method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": getKey() },
        body, signal
      });
      if (res.status === 404 && i + 1 < models.length) continue;
      if (!res.ok) throw new Error(messageFor(res.status));
      const data = await res.json();
      const candidate = data.candidates?.[0];
      const text = (candidate?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || "").join("").trim();
      if (!text) throw new Error(t("failed"));
      return text;
    }
    throw new Error(t("failed"));
  }
  const normalize = (s) => String(s || "").normalize("NFKC").toLowerCase()
    .replace(/[\p{P}\p{S}]+/gu, " ").replace(/\s+/g, " ").trim();
  const catalogCache = new Map();
  function readTracks(data) {
    const seen = new Set();
    const root = data?.data ?? data;
    const search = root?.searchV2;
    const top = search?.topResultsV2;
    const items = [top?.featured, top?.itemsV2, search?.tracksV2?.items]
      .flatMap((list) => Array.isArray(list) ? list : []);
    return items.flatMap((entry) => {
      const t = entry?.item?.data ?? entry?.item ?? entry?.data ?? entry;
      const uri = t?.uri ?? entry?.item?.uri ?? entry?._uri;
      const title = t?.name ?? t?.title;
      const artists = (Array.isArray(t?.artists) ? t.artists : t?.artists?.items ?? [])
        .map((a) => a?.profile?.name ?? a?.name ?? a?.data?.profile?.name ?? a?.data?.name).filter(Boolean);
      const identity = normalize(title) + "|" + artists.map(normalize).join("|");
      if (!/^spotify:track:[A-Za-z0-9]+$/.test(uri || "") || !title || !artists.length || seen.has(identity)) return [];
      seen.add(identity);
      return [{ uri, title, artists }];
    });
  }
  async function catalogSearch(query, signal) {
    if (signal.aborted) throw new Error(t("aborted"));
    const key = normalize(query);
    const cached = catalogCache.get(key);
    if (cached && Date.now() - cached.time < 300000) return cached.tracks;
    const gql = S.GraphQL;
    let definition = gql?.Definitions?.searchDesktop;
    if (!definition && S.Platform?.History?.push) {
      // Spotify lädt die Suchdefinition erst beim Öffnen seiner Suchseite.
      S.Platform.History.push("/search/" + encodeURIComponent(query));
      for (let i = 0; i < 50 && !definition && !signal.aborted; i++) {
        await new Promise((resolve) => setTimeout(resolve, 200));
        definition = gql?.Definitions?.searchDesktop;
      }
    }
    if (signal.aborted) throw new Error(t("aborted"));
    if (!definition || !gql?.Request) throw new Error(searchUnavailable());
    let response;
    try {
      response = await gql.Request(definition, {
        searchTerm: query, offset: 0, limit: 10, numberOfTopResults: 5,
        includeAudiobooks: false, includeArtistHasConcertsField: false,
        includePreReleases: false, includeLocalConcertsField: false, includeAuthors: false
      });
    } catch { throw new Error(searchUnavailable()); }
    if (!(response?.data?.searchV2 ?? response?.searchV2)?.tracksV2)
      throw new Error(t("failed"));
    const tracks = readTracks(response);
    if (catalogCache.size >= 100) catalogCache.delete(catalogCache.keys().next().value);
    catalogCache.set(key, { time: Date.now(), tracks });
    return tracks;
  }
  function matches(track, title, artist) {
    return normalize(track.title) === normalize(title) && track.artists.some((a) => normalize(a) === normalize(artist));
  }
  async function findSongs(q, signal) {
    const separators = { de: "von", en: "by", es: "de|por", fr: "par|de", it: "di", pt: "por|de" };
    const separator = separators[locale().split("-")[0]] || "by";
    const explicit = q.match(new RegExp("^\\s*(.+?)\\s+(?:" + separator + ")\\s+(.+?)\\s*$", "i"));
    if (explicit) {
      const tracks = await catalogSearch(explicit[1] + " " + explicit[2], signal);
      return tracks.filter((t) => matches(t, explicit[1], explicit[2])).slice(0, 5);
    }
    // Spotify findet auch Textzeilen. Seine Trefferreihenfolge bleibt erhalten.
    return (await catalogSearch(q, signal)).slice(0, 5);
  }
  async function send() {
    refreshLabels();
    const q = input.value.trim();
    if (!q || current) return;
    if (mode === "ask" && !getKey()) { settings(true); add(t("needsKey")); return; }
    input.value = "";
    add(q, "me");
    const reply = add(t(mode === "find" ? "searching" : "thinking"));
    const controller = new AbortController();
    let rejectStop;
    const stopped = new Promise((_, reject) => { rejectStop = reject; });
    const request = {
      controller, timedOut: false,
      stop(timedOut = false) {
        if (controller.signal.aborted) return;
        this.timedOut = timedOut;
        controller.abort();
        rejectStop(new Error("Anfrage beendet"));
      }
    };
    current = request;
    const started = Date.now();
    const update = () => {
      status.textContent = t(mode === "find" ? "searching" : "thinking") + " " +
        new Intl.NumberFormat(locale()).format(Math.floor((Date.now() - started) / 1000)) + " s";
    };
    update();
    const ticker = setInterval(update, 1000);
    const timeout = setTimeout(() => request.stop(true), 45000);
    $("[data-send]").disabled = true;
    $("[data-cancel]").hidden = false;
    try {
      if (mode === "ask") {
        const m = S.Player.data?.item?.metadata;
        const now = m ? " Currently playing: " + m.title + " by " + m.artist_name + "." : "";
        const contents = [...history, { role: "user", parts: [{ text: q }] }];
        const answer = await Promise.race([
          generate(contents, "You are a music assistant. Reply concisely in " + answerLanguage() +
            " (Spotify locale " + locale() + "). Use plain text without Markdown." + now, false, controller.signal), stopped
        ]);
        history = [...contents, { role: "model", parts: [{ text: answer }] }].slice(-8);
        reply.textContent = answer;
      } else {
        const songs = await Promise.race([findSongs(q, controller.signal), stopped]);
        reply.textContent = t(songs.length ? "results" : "noResults");
        for (const song of songs) {
          const b = document.createElement("button");
          b.textContent = song.title + " · " + song.artists.join(", ");
          b.onclick = () => S.Platform.History.push("/track/" + song.uri.split(":")[2]);
          log.append(b);
        }
      }
    } catch (err) {
      if (controller.signal.aborted) reply.textContent = t(request.timedOut ? "timeout" : "aborted");
      else if (err?.name === "TypeError") reply.textContent = t("network");
      else reply.textContent = err.message || t("failed");
    } finally {
      clearInterval(ticker);
      clearTimeout(timeout);
      if (current === request) current = null;
      status.textContent = "";
      $("[data-send]").disabled = false;
      $("[data-cancel]").hidden = true;
      log.scrollTop = log.scrollHeight;
    }
  }
  button.onclick = () => {
    refreshLabels();
    if (panel.classList.toggle("open")) input.focus();
    else current?.stop();
  };
  $("[data-send]").onclick = send;
  $("[data-cancel]").onclick = () => current?.stop();
  $("[data-settings]").onclick = () => settings($("[data-settings-row]").hidden);
  $("[data-save]").onclick = () => {
    const value = $("[data-key]").value.trim();
    if (!value) return;
    saveKey(value); settings(false); add(t("saved"));
  };
  $("[data-clear]").onclick = () => { saveKey(""); history = []; settings(false); add(t("removed")); };
  panel.querySelectorAll("[data-mode]").forEach((b) => {
    b.onclick = () => {
      mode = b.dataset.mode;
      $("[data-find-hint]").hidden = mode !== "find";
      panel.querySelectorAll("[data-mode]").forEach((x) => x.classList.toggle("on", x === b));
      refreshLabels();
      input.focus();
    };
  });
  panel.addEventListener("keydown", (e) => {
    if (e.key === "F11") return;
    e.stopPropagation();
    if (e.key === "Enter" && !e.isComposing) {
      if (e.target === input) send();
      if (e.target === $("[data-key]")) $("[data-save]").click();
    }
    if (e.key === "Escape") {
      panel.classList.remove("open");
      current?.stop();
    }
  });
})();
