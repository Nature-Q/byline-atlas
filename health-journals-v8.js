(() => {
  "use strict";
  // Journal Impact Factor data year and CAS March edition. Each classification has its own source.
  const year = 2025;
  window.AtlasHealthJournals = [
    {
      journal: "Environment International", issn: ["0160-4120","1873-6750"], year, jif: 10.2,
      jifSource: "https://dizin.docent.com.tr/en/dergiler/01604120",
      cas: {year, category: "环境科学与生态学（大类）", quartile: 1, top: true, source: "https://www.ais.cn/journal/database/2532"},
      jcr: [{category: "环境科学", quartile: 1}],
      jcrSource: "https://dizin.docent.com.tr/en/dergiler/01604120"
    },
    {
      journal: "Environmental Pollution", issn: ["0269-7491","1873-6424"], year, jif: 7.2,
      aliases: ["Environmental pollution (Barking, Essex : 1987)"],
      jifSource: "https://www.iit.comillas.edu/publicacion/info_revista/en/978/Environmental_Pollution",
      cas: {year, category: "环境科学与生态学（大类）", quartile: 2, top: false, source: "https://www.ais.cn/journal/database/2556"},
      jcr: [{category: "环境科学", quartile: 1}],
      jcrSource: "https://journalcompass.com/en/journals/environmental-pollution-02697491.html"
    },
    {
      journal: "Nutrients", issn: ["2072-6643"], year, jif: 5.8,
      jifSource: "https://www.mdpi.com/journal/nutrients/imprint",
      cas: {year, category: "医学（大类）", quartile: 2, top: false, source: "https://www.ais.cn/journal/database/8643"},
      jcr: [{category: "营养学", quartile: 1}],
      jcrSource: "https://www.mdpi.com/journal/nutrients/stats"
    },
    {
      journal: "Toxics", issn: ["2305-6304"], year, jif: 4.9,
      jifSource: "https://www.mdpi.com/about/announcements/17154",
      cas: {year, category: "环境科学与生态学（大类）", quartile: 3, top: false, source: "https://www.ais.cn/journal/database/10616"},
      jcr: [{category: "环境科学", quartile: 2}, {category: "毒理学", quartile: 1}],
      jcrSource: "https://www.mdpi.com/about/announcements/17154"
    },
    {
      journal: "BMC Public Health", issn: ["1471-2458"], year, jif: 4.4,
      jifSource: "https://link.springer.com/journal/12889",
      cas: {year, category: "医学（大类）", quartile: 2, top: false, source: "https://m.ais.cn/journal/database/1269"},
      jcr: [{category: "公共卫生、环境卫生与职业卫生", quartile: 1}],
      jcrSource: "https://journalcompass.com/en/journals/bmc-public-health-14712458.html"
    },
    {
      journal: "Health and Quality of Life Outcomes", issn: ["1477-7525"], year, jif: 3.9,
      jifSource: "https://link.springer.com/journal/12955",
      cas: {year, category: "医学（大类）", quartile: 2, top: false, source: "https://m.ais.cn/journal/database/3155"},
      jcr: [{category: "卫生保健与服务", quartile: 1}, {category: "卫生政策与服务", quartile: 1}],
      jcrSource: "https://journalcompass.com/en/journals/health-and-quality-of-life-outcomes-14777525.html"
    },
    {
      journal: "Quality of Life Research", issn: ["0962-9343","1573-2649"], year, jif: 3.4,
      aliases: ["Quality of life research : an international journal of quality of life aspects of treatment, care and rehabilitation"],
      jifSource: "https://link.springer.com/journal/11136",
      cas: {year, category: "医学（大类）", quartile: 3, top: false, source: "https://www.ais.cn/journal/database/7034"},
      jcr: [{category: "公共卫生、环境卫生与职业卫生", quartile: 1}, {category: "卫生政策与服务", quartile: 1}, {category: "卫生保健与服务", quartile: 2}, {category: "跨学科社会科学", quartile: 1}],
      jcrSource: "https://journalcompass.com/en/journals/quality-of-life-research-09629343.html"
    },
    {
      journal: "Ecotoxicology and Environmental Safety", issn: ["0147-6513","1090-2414"], year, jif: 6.6,
      jifSource: "https://dizin.docent.com.tr/tr/dergiler/01476513",
      cas: {year, category: "环境科学与生态学（大类）", quartile: 2, top: false, source: "https://www.ais.cn/journal/database/2424"},
      jcr: [{category: "环境科学", quartile: 1}, {category: "毒理学", quartile: 1}],
      jcrSource: "https://journalcompass.com/en/journals/ecotoxicology-and-environmental-safety-01476513.html"
    },
    {
      journal: "Environmental Research", issn: ["0013-9351","1096-0953"], year, jif: 8.2,
      jifSource: "https://dizin.docent.com.tr/en/dergiler/00139351",
      cas: {year, category: "环境科学与生态学（大类）", quartile: 2, top: false, source: "https://www.ais.cn/journal/database/2558"},
      jcr: [{category: "环境科学", quartile: 1}, {category: "公共卫生、环境卫生与职业卫生", quartile: 1}],
      jcrSource: "https://journalcompass.com/en/journals/environmental-research-00139351.html"
    },
    {
      journal: "Science Bulletin", issn: ["2095-9273","2095-9281"], year, jif: 20.7,
      jifSource: "https://goingpub.com/journal_detail/179.html",
      cas: {year, category: "综合性期刊（大类）", quartile: 1, top: true, source: "https://www.ais.cn/journal/database/9785"},
      jcr: [{category: "综合性学科", quartile: 1}],
      jcrSource: "https://journalcompass.com/en/journals/science-bulletin-20959273.html"
    },
    {
      journal: "Journal of Hazardous Materials", issn: ["0304-3894","1873-3336"], year, jif: 10.6,
      jifSource: "https://www.goingpub.com/journal_detail/643.html",
      cas: {year, category: "环境科学与生态学（大类）", quartile: 1, top: true, source: "https://m.ais.cn/journal/database/4605"},
      jcr: [{category: "环境工程", quartile: 1}, {category: "环境科学", quartile: 1}],
      jcrSource: "https://journalcompass.com/en/journals/journal-of-hazardous-materials-03043894.html"
    },
    {
      journal: "China CDC Weekly", issn: ["2096-7071","2097-3101"], year, jif: 3.5,
      jifSource: "https://weekly.chinacdc.cn/volumeList",
      cas: {year, category: "医学（大类）", quartile: 4, top: false, source: "https://www.ais.cn/journal/database/38965"},
      jcr: [{category: "公共卫生、环境卫生与职业卫生", quartile: 1}],
      jcrSource: "https://weekly.chinacdc.cn/volumeList"
    },
    {
      journal: "Frontiers in Public Health", issn: ["2296-2565"], year, jif: 4.1,
      jifSource: "https://www.frontiersin.org/journals/public-health/about",
      cas: {year, category: "医学（大类）", quartile: 3, top: false, source: "https://www.ais.cn/journal/database/10378"},
      jcr: [{category: "公共卫生、环境卫生与职业卫生", quartile: 1}],
      jcrSource: "https://journalcompass.com/en/journals/frontiers-in-public-health-22962565.html"
    },
    {
      journal: "Frontiers in Nutrition", issn: ["2296-861X"], year, jif: 5.5,
      jifSource: "https://www.frontiersin.org/journals/nutrition",
      cas: {year, category: "农林科学（大类）", quartile: 2, top: false, source: "https://www.ais.cn/journal/database/10614"},
      jcr: [{category: "营养学", quartile: 1}],
      jcrSource: "https://journalcompass.com/en/journals/frontiers-in-nutrition-2296861x.html"
    },
    {
      journal: "The Journal of Clinical Hypertension", issn: ["1524-6175","1751-7176"], year, jif: 2.9,
      aliases: ["Journal of clinical hypertension (Greenwich, Conn.)"],
      jifSource: "https://referencecitationanalysis.com/InCiteJournalInfo?id=13331",
      cas: {year, category: "医学（大类）", quartile: 3, top: false, source: "https://www.ais.cn/journal/database/4308"},
      jcr: [{category: "外周血管病", quartile: 2}],
      jcrSource: "https://journalcompass.com/en/journals/journal-of-clinical-hypertension-15246175.html"
    },
    {
      journal: "Biomedical and Environmental Sciences", issn: ["0895-3988","2214-0190"], year, jif: 4.5,
      aliases: ["Biomedical and environmental sciences : BES"],
      jifSource: "https://www.goingpub.com/journal_detail/3188.html",
      cas: {year, category: "医学（大类）", quartile: 4, top: false, source: "https://www.ais.cn/journal/database/1162"},
      jcr: [{category: "公共卫生、环境卫生与职业卫生", quartile: 1}, {category: "环境科学", quartile: 2}],
      jcrSource: "https://journalcompass.com/en/journals/biomedical-and-environmental-sciences-08953988.html"
    },
    {
      journal: "Environment & Health", issn: ["2833-8278"], year, jif: 8.8,
      aliases: ["Environment & health (Washington, D.C.)"],
      jifSource: "https://pubs.acs.org/journal/ehnea2",
      jcr: [{category: "环境科学", quartile: 1}],
      jcrSource: "https://www.ais.cn/journal/database/43147"
    }
  ];
})();
