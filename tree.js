// Twicket Point family tree, from "Baker-FamilyTree v2.pdf" (2024) plus updates from Malcolm (Dec 2026).
// P(name, years, opts, ...unions). opts: e = on the email list (shown dark), m = branch manager, r = other role (shown as a label), x = not a lineal descendant (a spouse's child), d = died (years show span), note = short note.
// U(spouse, label, opts, ...children). opts: end = 'div' (divorced/separated) or 'd' (ended by death); st = children are the spouse's, from another marriage.
(function () {
  const P = (n, y, o, ...u) => ({ n, y: y || '', ...(o || {}), u });
  const U = (s, m, o, ...c) => ({ s, m: m || '', ...(o || {}), c });

  // Ancestors, drawn as lines that meet at Mitchell and Barbara.
  const ancestors = [
    { title: 'Gratwick', place: 'Albany and Buffalo, N.Y.', chain: [
      ['Edward H. Gratwick', 'and Ann Goffe', 'came from England, 1830'],
      ['William Henry Gratwick', '1839–1899, and Martha Weare', 'Buffalo lumber; H. H. Richardson house'],
      ['William H. "Harry" Gratwick Jr.', '1870–1934, and Emilie Mitchell ("Mima")', 'Linwood Gardens, Pavilion, N.Y.'],
      ['Mitchell "Mit" Gratwick', '1900–1982', '"Pinpa"; psychiatrist and headmaster; brothers Roger and Bill (and H), sister Theresa']
    ] },
    { title: 'Perkins', place: 'Mitchell\'s first marriage', chain: [
      ['John Forbes Perkins ("Pop")', '1878–1964, and Molly ("Mompy")', '1881–1962'],
      ['Katharine ("K") Perkins', '1907–1928 or 1929', 'married Mitchell in 1926; died young']
    ], note: 'K\'s brothers: Johnny (1909–1966) and Fran, parents of Molly, Kathy and Kip; Mac (1913–1995) and Sheila, parents of Rap, Sara, Sam and William.' },
    { title: 'Raymond and Mason', place: 'New York', chain: [
      ['Henry Jarvis Raymond', '1820–1869', 'founded the New York Times, 1851'],
      ['Mary Elizabeth Raymond', '1849–1897, and Earl Philip Mason', 'a violinist'],
      ['Ethel Mason', '1874–1926', 'second wife of Edward Burnett']
    ] },
    { title: 'Burnett', place: 'Boston and Southborough, Mass.', chain: [
      ['Joseph Burnett', '1820–1894, and Josephine Cutter', 'ether, 1846; Burnett\'s vanilla; St. Mark\'s and Fay Schools'],
      ['Edward Burnett', '1849–1925, and Ethel Mason', 'congressman; barn architect, Biltmore'],
      ['Barbara Burnett', '1906–1990', '"Granny"; violinist, teacher and actress']
    ] }
  ];

  const root = P('Mitchell Gratwick', '1900–1982', { d: 1 },
    U(P('Katharine ("K")', '1907–1928/29', { d: 1 }), 'm. 1926', { end: 'd' }),
    U(P('Barbara', '1906–1990', { d: 1 }), 'm. 1933', {},

      // Harry branch
      P('Harry', '1936', { e: 1 },
        U(P('Tita', '1940'), 'm. 1960', {},
          P('Philip', '1965', { e: 1, m: 1 },
            U(P('Marina', '1973', {}, U(P('', ''), '', {},
                P('Oleg', '1992', { e: 1 }, U(P('Serafina', '1993'), '', {})))), 'm. 2001', {},
              P('Peter', '2006', { e: 1 }))),
          P('Steve', '1968', { e: 1, r: 'secretary' }))),

      // Katharine branch
      P('Katharine ("Tinka")', '1938', { e: 1 },
        U(P('John Baker', '1927–1994', { d: 1 }, U(P('Sally', '1930–1960', { d: 1 }), 'm. 1955', { end: 'd' },
            P('Jack', '1957', { e: 1 },
              U(P('Melpo', '1955'), '', { end: 'div' },
                P('Mari', '1989', { e: 1 }),
                P('Christoph', '1991', { e: 1 }, U(P('Porscha', '1990'), 'm. 2023', {}, P('Gaia', '2025')))),
              U(P('Arlene', '1959–2025', { d: 1 }), '', { end: 'div' },
                P('Oz', '2003', { e: 1 })),
              U(P('Shuchi', '1986'), 'm. 2026', {})),
            P('Kendall', '1958', { e: 1 },
              U(P('Sonia', '1958'), 'm. 1998', {}, P('Jasmine', '2000', { e: 1 }))),
            P('Andrew', '1959', { e: 1 },
              U(P('Lynn', '1957'), '', { end: 'div' },
                P('Maya', '1978', { e: 1 },
                  U(P('Paul', '1974', {}, U(P('', ''), '', {}, P('Dorothy', '2007', { x: 1 }))), 'together since about 2015', {}, P('Diana', '2017'), P('Bruce', '2021'))),
                P('Margie', '1980', { e: 1 },
                  U(P('Sebastian', '1976'), '', {}, P('Louis', '2014'), P('Miles', '2017'), P('Jojo', '2022'))),
                P('Isaac', '1992', { e: 1 },
                  U(P('Emma', '1990'), 'm. 2022', {}, P('Milo', '2024')))),
              U(P('Andrea', '1965', {}, U(P('David Henry', ''), '', {},
                P('Isaac', '1990', { x: 1 }), P('Alec', '1992', { x: 1 }))), 'm. 2000', {})))),
          'm. 1965', { end: 'd' },
          P('Mitchell', '1967–1993', { d: 1 }),
          P('Malcolm', '1968', { e: 1, m: 1 },
            U(P('Christina', '1969'), 'm. 1995', {}, P('Ellie', '2000', { e: 1 }), P('Colin', '2003', { e: 1 })))),
        U(P('Pete Titelman', '1944'), 'm. 1998', { st: 1 },
          P('Sam', '1978', { note: "Pete's son" }),
          P('Claire', '1980', { note: "Pete's daughter" }, U(P('Amir Kenan', '1980'), 'm. 2024', {})))),

      // Joel branch
      P('Joel', '1941', { e: 1, m: 1 },
        U(P('Laura', 'c. 1941'), '', { end: 'div' },
          P('Laura', '1973', { e: 1, r: 'bookkeeper' }),
          P('Katharine', '1975', { e: 1 },
            U(P('Niaz Farooqi', '1969'), '', {}, P('Ali', '2005'), P('Hasbi', '2008')))),
        U(P('Becky', '1950'), 'm. 1986', {},
          P('Sarah', '1989', { e: 1 },
            U(P('Rich Moran', '1986'), '', {}, P('Jack', '2021'), P('Anna', '2023'), P('Luke', '2025'))))),

      // Geoff branch
      P('Geoff', '1943', { e: 1, m: 1 },
        U(P('Lucy', '1944'), 'm. 1977', {},
          P('Myles', '1981', { e: 1, r: 'co-manager' },
            U(P('Amanda', '1982'), '', {}, P('Seara', '2001'), P('Jason', '2005'), P('Damian', '2006'), P('Mark', '2008'), P('Brielle', '2012'))),
          P('Liz', '', { e: 1 },
            U(P('Justin Loson', '1984'), '', {}, P('Jade', '2014'), P('Jordyn', '2016'), P('Jeanna', '2021'))))),

      // Jane branch
      P('Jane', '1945', { e: 1 },
        U(P('Lewis Bryden', '1944'), '', { end: 'div' },
          P('Nell', '1977', { e: 1, m: 1 },
            U(P('Alistair', ''), '', { end: 'div' }, P('Tala', '2014')),
            U(P('', ''), '', {}, P('Darcy', '2025')))),
        U(P('Chris Krueger', '1950'), 'm. 1988', {}))
    ));

  window.TPTREE = { ancestors, root, branches: ['Harry', 'Katharine ("Tinka")', 'Joel', 'Geoff', 'Jane'] };
})();
