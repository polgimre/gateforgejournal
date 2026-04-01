'use client';

import { useState, useEffect } from 'react';

// Magyar névnap lista
const magyarNevnapok = {
  '1-1': 'Fruzsina',
  '1-2': 'Ábel',
  '1-3': 'Genovéva',
  '1-4': 'Titusz',
  '1-5': 'Simon',
  '1-6': 'Boldizsár',
  '1-7': 'Attila',
  '1-8': 'Gyöngyvér',
  '1-9': 'Marcell',
  '1-10': 'Melánia',
  '1-11': 'Ágota',
  '1-12': 'Ernő',
  '1-13': 'Veronika',
  '1-14': 'Bódog',
  '1-15': 'Loránd',
  '1-16': 'Gusztáv',
  '1-17': 'Antal',
  '1-18': 'Piroska',
  '1-19': 'Sára',
  '1-20': 'Fábián',
  '1-21': 'Ágnes',
  '1-22': 'Vince',
  '1-23': 'Zelma',
  '1-24': 'Timót',
  '1-25': 'Pál',
  '1-26': 'Vanda',
  '1-27': 'Angelika',
  '1-28': 'Károly',
  '1-29': 'Adél',
  '1-30': 'Martina',
  '1-31': 'Marcella',
  '2-1': 'Ignác',
  '2-2': 'Karolina',
  '2-3': 'Balázs',
  '2-4': 'Ráhel',
  '2-5': 'Ágota',
  '2-6': 'Dorottya',
  '2-7': 'Tódor',
  '2-8': 'Aranka',
  '2-9': 'Abigél',
  '2-10': 'Elvira',
  '2-11': 'Bertold',
  '2-12': 'Lívia',
  '2-13': 'Ella',
  '2-14': 'Bálint',
  '2-15': 'Kolos',
  '2-16': 'Julianna',
  '2-17': 'Donát',
  '2-18': 'Bernadett',
  '2-19': 'Zsuzsanna',
  '2-20': 'Aladár',
  '2-21': 'Eleonóra',
  '2-22': 'Gerzson',
  '2-23': 'Alfréd',
  '2-24': 'Mátyás',
  '2-25': 'Géza',
  '2-26': 'Edina',
  '2-27': 'Ákos',
  '2-28': 'Elemér',
  '2-29': 'Román',
  '3-1': 'Albin',
  '3-2': 'Lujza',
  '3-3': 'Kornélia',
  '3-4': 'Kázmér',
  '3-5': 'Adorján',
  '3-6': 'Leonóra',
  '3-7': 'Tamás',
  '3-8': 'Zoltán',
  '3-9': 'Franciska',
  '3-10': 'Ildikó',
  '3-11': 'Szilárd',
  '3-12': 'Gergely',
  '3-13': 'Krisztián',
  '3-14': 'Matild',
  '3-15': 'Kristóf',
  '3-16': 'Henrietta',
  '3-17': 'Gertrúd',
  '3-18': 'Sándor',
  '3-19': 'József',
  '3-20': 'Klaudia',
  '3-21': 'Benedek',
  '3-22': 'Beáta',
  '3-23': 'Emőke',
  '3-24': 'Gábor',
  '3-25': 'Irén',
  '3-26': 'Emánuel',
  '3-27': 'Hajnalka',
  '3-28': 'Gedeon',
  '3-29': 'Auguszta',
  '3-30': 'Zalán',
  '3-31': 'Árpád',
  '4-1': 'Hugó',
  '4-2': 'Áron',
  '4-3': 'Buda',
  '4-4': 'Izidor',
  '4-5': 'Vince',
  '4-6': 'Vilmos',
  '4-7': 'Herman',
  '4-8': 'Dénes',
  '4-9': 'Erhard',
  '4-10': 'Zsolt',
  '4-11': 'Leó',
  '4-12': 'Gyula',
  '4-13': 'Ida',
  '4-14': 'Tibor',
  '4-15': 'Anasztázia',
  '4-16': 'Csongor',
  '4-17': 'Rudolf',
  '4-18': 'Andrea',
  '4-19': 'Emma',
  '4-20': 'Tivadar',
  '4-21': 'Konrád',
  '4-22': 'Csilla',
  '4-23': 'Béla',
  '4-24': 'György',
  '4-25': 'Márk',
  '4-26': 'Ervin',
  '4-27': 'Zita',
  '4-28': 'Valéria',
  '4-29': 'Péter',
  '4-30': 'Katalin',
  '5-1': 'Fülöp',
  '5-2': 'Zsigmond',
  '5-3': 'Tímea',
  '5-4': 'Mónika',
  '5-5': 'Györgyi',
  '5-6': 'Frida',
  '5-7': 'Gizella',
  '5-8': 'Mihály',
  '5-9': 'Gergely',
  '5-10': 'Ármin',
  '5-11': 'Ferenc',
  '5-12': 'Pongrác',
  '5-13': 'Szervác',
  '5-14': 'Bonifác',
  '5-15': 'Zsófia',
  '5-16': 'Mózes',
  '5-17': 'Paszkál',
  '5-18': 'Erik',
  '5-19': 'Ivó',
  '5-20': 'Bernát',
  '5-21': 'Konstantin',
  '5-22': 'Júlia',
  '5-23': 'Dezső',
  '5-24': 'Eszter',
  '5-25': 'Orbán',
  '5-26': 'Fülöp',
  '5-27': 'Hella',
  '5-28': 'Emil',
  '5-29': 'Magdolna',
  '5-30': 'Janka',
  '5-31': 'Angéla',
  '6-1': 'Tünde',
  '6-2': 'Kármen',
  '6-3': 'Klotild',
  '6-4': 'Bulcsú',
  '6-5': 'Fatime',
  '6-6': 'Norbert',
  '6-7': 'Róbert',
  '6-8': 'Medárd',
  '6-9': 'Félix',
  '6-10': 'Margit',
  '6-11': 'Barnabás',
  '6-12': 'Villő',
  '6-13': 'Antal',
  '6-14': 'Vazul',
  '6-15': 'Jolán',
  '6-16': 'Jusztin',
  '6-17': 'Laura',
  '6-18': 'Arnold',
  '6-19': 'Gyárfás',
  '6-20': 'Rafael',
  '6-21': 'Alajos',
  '6-22': 'Paulina',
  '6-23': 'Zoltán',
  '6-24': 'Iván',
  '6-25': 'Vilmos',
  '6-26': 'János',
  '6-27': 'László',
  '6-28': 'Levente',
  '6-29': 'Péter',
  '6-30': 'Pál',
  '7-1': 'Tihamér',
  '7-2': 'Ottó',
  '7-3': 'Kornél',
  '7-4': 'Ulrik',
  '7-5': 'Emese',
  '7-6': 'Csaba',
  '7-7': 'Apollónia',
  '7-8': 'Ellák',
  '7-9': 'Lukrécia',
  '7-10': 'Amália',
  '7-11': 'Nóra',
  '7-12': 'Izabella',
  '7-13': 'Jenő',
  '7-14': 'Örs',
  '7-15': 'Henrik',
  '7-16': 'Valter',
  '7-17': 'Endre',
  '7-18': 'Frigyes',
  '7-19': 'Emília',
  '7-20': 'Illés',
  '7-21': 'Dániel',
  '7-22': 'Magdolna',
  '7-23': 'Lenke',
  '7-24': 'Kinga',
  '7-25': 'Kristóf',
  '7-26': 'Anna',
  '7-27': 'Liliána',
  '7-28': 'Szabolcs',
  '7-29': 'Márta',
  '7-30': 'Judit',
  '7-31': 'Oszkár',
  '8-1': 'Boglárka',
  '8-2': 'Lehel',
  '8-3': 'Hermina',
  '8-4': 'Dominika',
  '8-5': 'Krisztina',
  '8-6': 'Berta',
  '8-7': 'Ibolya',
  '8-8': 'László',
  '8-9': 'Emőd',
  '8-10': 'Lőrinc',
  '8-11': 'Zsuzsanna',
  '8-12': 'Klára',
  '8-13': 'Ipoly',
  '8-14': 'Marcell',
  '8-15': 'Mária',
  '8-16': 'Ábrahám',
  '8-17': 'Jácint',
  '8-18': 'Ilona',
  '8-19': 'Huba',
  '8-20': 'István',
  '8-21': 'Sámuel',
  '8-22': 'Menyhért',
  '8-23': 'Bence',
  '8-24': 'Bertalan',
  '8-25': 'Lajos',
  '8-26': 'Izsó',
  '8-27': 'Gáspár',
  '8-28': 'Ágoston',
  '8-29': 'Beatrix',
  '8-30': 'Rózsa',
  '8-31': 'Erika',
  '9-1': 'Egyed',
  '9-2': 'Dorina',
  '9-3': 'Hilda',
  '9-4': 'Rozália',
  '9-5': 'Viktor',
  '9-6': 'Zakariás',
  '9-7': 'Regina',
  '9-8': 'Mária',
  '9-9': 'Ádám',
  '9-10': 'Nikolett',
  '9-11': 'Teodóra',
  '9-12': 'Mária',
  '9-13': 'Kornél',
  '9-14': 'Szeréna',
  '9-15': 'Enikő',
  '9-16': 'Edit',
  '9-17': 'Zsófia',
  '9-18': 'Diána',
  '9-19': 'Vilhelmina',
  '9-20': 'Friderika',
  '9-21': 'Máté',
  '9-22': 'Móric',
  '9-23': 'Tekla',
  '9-24': 'Gellért',
  '9-25': 'Eufrozina',
  '9-26': 'Jusztina',
  '9-27': 'Adalbert',
  '9-28': 'Vencel',
  '9-29': 'Mihály',
  '9-30': 'Jeromos',
  '10-1': 'Malvin',
  '10-2': 'Petra',
  '10-3': 'Helga',
  '10-4': 'Ferenc',
  '10-5': 'Aurél',
  '10-6': 'Brúnó',
  '10-7': 'Amália',
  '10-8': 'Koppány',
  '10-9': 'Dénes',
  '10-10': 'Gedeon',
  '10-11': 'Brigitta',
  '10-12': 'Miksa',
  '10-13': 'Kálmán',
  '10-14': 'Helén',
  '10-15': 'Teréz',
  '10-16': 'Gál',
  '10-17': 'Hedvig',
  '10-18': 'Lukács',
  '10-19': 'Nándor',
  '10-20': 'Vendel',
  '10-21': 'Orsolya',
  '10-22': 'Előd',
  '10-23': 'Gyöngyi',
  '10-24': 'Salamon',
  '10-25': 'Blanka',
  '10-26': 'Dömötör',
  '10-27': 'Szabina',
  '10-28': 'Simon',
  '10-29': 'Nárcisz',
  '10-30': 'Alfonz',
  '10-31': 'Farkas',
  '11-1': 'Marianna',
  '11-2': 'Achilles',
  '11-3': 'Győző',
  '11-4': 'Károly',
  '11-5': 'Imre',
  '11-6': 'Lénárd',
  '11-7': 'Rezső',
  '11-8': 'Zsombor',
  '11-9': 'Tivadar',
  '11-10': 'Réka',
  '11-11': 'Márton',
  '11-12': 'Jónás',
  '11-13': 'Szilvia',
  '11-14': 'Aliz',
  '11-15': 'Lipót',
  '11-16': 'Ödön',
  '11-17': 'Hortenzia',
  '11-18': 'Jenő',
  '11-19': 'Erzsébet',
  '11-20': 'Jolán',
  '11-21': 'Olivér',
  '11-22': 'Cecília',
  '11-23': 'Kelemen',
  '11-24': 'Emma',
  '11-25': 'Katalin',
  '11-26': 'Virág',
  '11-27': 'Virgil',
  '11-28': 'Stefánia',
  '11-29': 'Taksony',
  '11-30': 'András',
  '12-1': 'Elza',
  '12-2': 'Melinda',
  '12-3': 'Ferenc',
  '12-4': 'Borbála',
  '12-5': 'Vilma',
  '12-6': 'Miklós',
  '12-7': 'Ambrus',
  '12-8': 'Mária',
  '12-9': 'Natália',
  '12-10': 'Judit',
  '12-11': 'Árpád',
  '12-12': 'Gabriella',
  '12-13': 'Luca',
  '12-14': 'Szilárda',
  '12-15': 'Valér',
  '12-16': 'Aletta',
  '12-17': 'Lázár',
  '12-18': 'Auguszta',
  '12-19': 'Viola',
  '12-20': 'Teofil',
  '12-21': 'Tamás',
  '12-22': 'Zénó',
  '12-23': 'Viktória',
  '12-24': 'Ádám',
  '12-25': 'Karácsony',
  '12-26': 'István',
  '12-27': 'János',
  '12-28': 'Kamilla',
  '12-29': 'Tamás',
  '12-30': 'Dávid',
  '12-31': 'Szilveszter'
};

export default function MiniCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [todaysNameday, setTodaysNameday] = useState('');

  useEffect(() => {
    const today = new Date();
    const monthDay = `${today.getMonth() + 1}-${today.getDate()}`;
    setTodaysNameday(magyarNevnapok[monthDay] || '');
  }, []);

  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const monthName = currentDate.toLocaleDateString('hu-HU', { month: 'long', year: 'numeric' });
  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const today = new Date();

  const days = [];
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const getNamedayForDate = (day) => {
    const monthDay = `${currentDate.getMonth() + 1}-${day}`;
    return magyarNevnapok[monthDay];
  };

  const isToday = (day) => {
    return (
      day &&
      today.getDate() === day &&
      today.getMonth() === currentDate.getMonth() &&
      today.getFullYear() === currentDate.getFullYear()
    );
  };

  return (
    <div className="bg-zinc-800 p-3 rounded-lg text-white min-w-max">
      <div className="text-center mb-3">
        <div className="text-sm font-bold text-blue-400 mb-2">
          {today.toLocaleDateString('hu-HU', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
        {todaysNameday && (
          <div className="text-xs text-yellow-400 font-semibold">
            Névnap: {todaysNameday}
          </div>
        )}
      </div>

      <div className="border-t border-zinc-600 pt-2">
        <div className="flex justify-between items-center mb-2">
          <button onClick={handlePrevMonth} className="text-xs px-2 py-1 bg-zinc-700 rounded hover:bg-zinc-600">
            ←
          </button>
          <span className="text-xs font-bold">{monthName}</span>
          <button onClick={handleNextMonth} className="text-xs px-2 py-1 bg-zinc-700 rounded hover:bg-zinc-600">
            →
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-xs">
          {['V', 'H', 'K', 'Sze', 'Cs', 'P', 'Szo'].map(day => (
            <div key={day} className="text-center font-bold text-gray-400 w-6">
              {day}
            </div>
          ))}
          
          {days.map((day, idx) => {
            const nameday = day ? getNamedayForDate(day) : null;
            const isTodayDate = isToday(day);
            
            return (
              <div
                key={idx}
                className={`text-center w-6 h-6 flex items-center justify-center rounded text-xs ${
                  isTodayDate
                    ? 'bg-blue-500 font-bold'
                    : nameday
                    ? 'bg-yellow-600 text-yellow-100'
                    : 'text-gray-400'
                }`}
                title={nameday ? `${day}. - ${nameday}` : ''}
              >
                {day}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
