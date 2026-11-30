(() => {
  "use strict";
  const name = "Ning Kang", verifiedOn = "2026-12-01";
  const profiles = [
    {
      key: "ning-pku-electronics", affiliation: "北京大学电子学院 · 物理电子学研究所",
      unitAliases: ["Peking University", "School of Electronics", "PKU", "北大", "物理电子学"],
      topics: ["纳米电子器件", "介观输运", "半导体纳米线"],
      source: "北京大学电子学院", url: "https://ele.pku.edu.cn/dzxxen/info/1034/1251.htm",
      ids: {orcid: "0000-0003-4478-8402", openalex: "A5100642734"},
      papers: [
        [2018, "Two-Dimensional Quantum Transport in Free-Standing InSb Nanosheets", "Nano Letters", "10.1021/acs.nanolett.8b04556",
          "Ning Kang|Dingxun Fan|Jinhua Zhi|Dong Pan|Sen Li|Cheng Wang|Jingkun Guo|Jianhua Zhao|Hongqi Xu",
          "https://pubs.acs.org/doi/10.1021/acs.nanolett.8b04556", "article", "论文于 2018 年在线发表。出版社列出北京大学电子学系署名。"],
        [2017, "Ballistic transport and quantum interference in InSb nanowire devices", "Chinese Physics B", "10.1088/1674-1056/26/2/027305",
          "Sen Li|Guang-Yao Huang|Jing-Kun Guo|Ning Kang|Philippe Caroff|Hong-Qi Xu",
          "https://cpb.iphy.ac.cn/article/doi/10.1088/1674-1056/26/2/027305", "article", "论文列出北大电子学系，研究方向和共同作者与纳米器件论文吻合。"]
      ]
    },
    {
      key: "ning-cityu", affiliation: "香港城市大学 · 材料科学及工程学系", unitAliases: ["City University of Hong Kong", "CityUHK", "城大", "港城大"],
      source: "CityUHK Scholars", url: "https://scholars.cityu.edu.hk/en/persons/ningkang5/",
      topics: ["发光材料", "光学测温"], ids: {orcid: "0009-0004-3410-7540"}, chineseName: "康宁",
      papers: [
        [2025, "Sensitive multimode luminescence thermometry through CaZnOS:Pb²⁺/Mn²⁺ microcrystals", "Journal of Luminescence", "10.1016/j.jlumin.2024.121016",
          "Shuohan Li|Xin Zhang|Jiangkun Chen|Weilin Zheng|Yang Guo|Yaxin Cao|Ning Kang|Yongzheng Fang|Feng Wang",
          "https://scholars.cityu.edu.hk/en/publications/sensitive-multimode-luminescence-thermometry-through-caznospbsup-/",
          "article", "校方论文署名页直接链接这位作者的机构档案。"]
      ]
    },
    {
      key: "ning-inl", affiliation: "Idaho National Laboratory · Power & Energy Systems", unitAliases: ["爱达荷国家实验室", "INL", "Argonne National Laboratory", "阿贡国家实验室"],
      topics: ["电力系统", "微电网", "可再生能源"], source: "Idaho National Laboratory",
      url: "https://inl.elsevierpure.com/en/persons/ning-kang/", ids: {orcid: "0000-0002-6736-3733", dblp: "290/0788"},
      papers: [
        [2026, "Small Nuclear Reactors in Microgrids: Modeling and Flexibility Provision", "IEEE Power & Energy Society General Meeting", "10.1109/PESGM58988.2026.11693414",
          "Yemi Ojo|Bikash Poudel|Timothy R. McJunkin|Ning Kang", "https://inl.elsevierpure.com/en/publications/small-nuclear-reactors-in-microgrids-modeling-and-flexibility-pro/", "conference-paper"],
        [2024, "Analysis of AC-DC Converters for Grid-tied High Temperature Steam Electrolysis Systems", "IEEE Energy Conversion Congress and Exposition", "10.1109/ECCE55643.2024.10861685",
          "Temitayo O. Olowu|Amey Shigrekar|Micah J. Casteel|Ning Kang|Jeremy L. Hartvigsen|Tyler L. Westover", "https://inl.elsevierpure.com/en/publications/analysis-of-ac-dc-converters-for-grid-tied-high-temperature-steam/", "conference-paper"],
        [2024, "Baseload Hydrogen Production Using Nuclear and Renewable Energy: A Comparative Analysis", "IEEE Green Technologies Conference", "10.1109/GreenTech58819.2024.10520502",
          "Bikash Poudel|Daniel Wendt|Timothy McJunkin|Ning Kang|Richard Boardman", "https://inl.elsevierpure.com/en/publications/baseload-hydrogen-production-using-nuclear-and-renewable-energy-a/", "conference-paper"]
      ]
    }
  ];
  function candidate(p) {
    return {name, id: "ORCID/" + p.ids.orcid, provider: "orcid", orcid: p.ids.orcid, providerIds: {...p.ids},
      snapshotKey: p.key, affiliation: p.affiliation, topics: [...p.topics], aliases: p.chineseName ? [name, p.chineseName] : [name],
      sourceNames: [p.source], url: p.url, profileUrl: p.url, detail: p.topics.join(" · "),
      sampleTitle: p.papers[0][1], sampleUrl: p.papers[0][5], snapshotCount: p.papers.length};
  }
  function record(profile, [year, title, journal, doi, ordered, evidenceUrl, workType, identityEvidence]) {
    const authors = ordered.split("|"), i = authors.indexOf(name), url = "https://doi.org/" + doi;
    return {id: doi, doi, year, title, journal, authors, workType, url, evidenceUrl,
      roles: i === 0 ? ["first"] : [], roleUnknown: true, firstUnit: null,
      source: profile.source, identityEvidence: identityEvidence || "机构目录在该篇的 Ning Kang 署名旁链接到同一作者档案。",
      identityPending: false, identityStatus: "supported", identityBasis: "publication", identityEvidenceUrl: evidenceUrl,
      byline: authors.map((author, index) => ({name: author, isTarget: index === i, position: index === 0 ? "first" : index === authors.length - 1 ? "last" : "middle"})),
      provenance: [{source: profile.source, id: profile.key, url: profile.url}, {source: "论文署名", id: doi, url: evidenceUrl}]};
  }
  const norm = x => String(x || "").normalize("NFKC").trim().toLowerCase().replace(/[\s,，-]+/g, "");
  function search(query, unit = "") {
    const q = norm(query), hint = norm(unit);
    return profiles.filter(p => {
      const match = q === "ningkang" || q === "kangning" || (p.chineseName && q === norm(p.chineseName));
      return match && (!hint || [p.affiliation, ...p.unitAliases].map(norm).some(x => x.includes(hint)));
    }).map(candidate);
  }
  function scope(value) {
    const p = profiles.find(p => p.key === value?.snapshotKey);
    if (!p) return null;
    const records = p.papers.map(work => record(p, work));
    return {mode: "author", kind: "catalog-snapshot", name, displayName: name, affiliation: p.affiliation,
      records, total: records.length, source: p.source, website: p.url, catalog: p.url, verifiedOn, candidate: candidate(p),
      note: "该目录已核对 " + records.length + " 篇代表作（" + verifiedOn + "）。其他论文可通过作者标识继续读取。"};
  }
  window.AtlasNamesakesV6 = Object.freeze({search, scope});
})();
