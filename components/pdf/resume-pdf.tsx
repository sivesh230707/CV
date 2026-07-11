import {
  Document,
  Image,
  Link,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import { htmlToLines, htmlToPlainText } from "@/utils/sanitize";
import { formatRange } from "@/utils/dates";
import type { ResumeData } from "@/types/resume";

/**
 * ATS-safe single-column PDF. Times approximates the Caslon display used
 * on screen; Helvetica carries the body. The QR code in the masthead links
 * to the live portfolio (with ?src=qr so scans are counted).
 */

const ink = "#1a2129";
const soft = "#4c5a66";
const faint = "#8a949c";
const rule = "#d5dade";

const styles = StyleSheet.create({
  page: {
    paddingVertical: 44,
    paddingHorizontal: 50,
    fontFamily: "Helvetica",
    fontSize: 9.5,
    color: ink,
    lineHeight: 1.45,
  },
  masthead: { flexDirection: "row", justifyContent: "space-between" },
  name: { fontFamily: "Times-Bold", fontSize: 26, lineHeight: 1.1 },
  headline: { marginTop: 3, fontSize: 10.5, color: soft },
  contact: { marginTop: 8, fontSize: 8.5, color: soft },
  contactLink: { color: "#2e7a96", textDecoration: "none" },
  qrBlock: { alignItems: "center", width: 74 },
  qr: { width: 58, height: 58 },
  qrCaption: { marginTop: 3, fontSize: 6.5, color: faint, textAlign: "center" },
  section: { marginTop: 14 },
  sectionLabel: {
    fontSize: 8,
    letterSpacing: 2,
    color: faint,
    textTransform: "uppercase",
    borderBottomWidth: 0.75,
    borderBottomColor: rule,
    paddingBottom: 3,
    marginBottom: 7,
  },
  itemHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  itemTitle: { fontFamily: "Helvetica-Bold", fontSize: 10 },
  itemSub: { color: soft, fontSize: 9 },
  dates: { fontSize: 8, color: faint },
  bulletRow: { flexDirection: "row", marginTop: 2.5, paddingRight: 8 },
  bulletDot: { width: 10, color: soft },
  bulletText: { flex: 1 },
  item: { marginBottom: 8 },
  skillLine: { marginBottom: 2.5 },
});

export function ResumePdf({
  data,
  qrDataUrl,
  portfolioUrl,
}: {
  data: ResumeData;
  qrDataUrl: string;
  portfolioUrl: string;
}) {
  const { basics } = data;
  // Clickable contact entries: [label, href]. Location stays plain text.
  const contact: { text: string; href?: string }[] = [
    basics.email && {
      text: basics.email,
      href: `mailto:${basics.email}`,
    },
    basics.phone && {
      text: basics.phone,
      href: `tel:${basics.phone.replace(/[^+\d]/g, "")}`,
    },
    basics.location && { text: basics.location },
    basics.website && { text: strip(basics.website), href: http(basics.website) },
    basics.linkedin && {
      text: strip(basics.linkedin),
      href: http(basics.linkedin),
    },
    basics.github && { text: strip(basics.github), href: http(basics.github) },
  ].filter(Boolean) as { text: string; href?: string }[];

  return (
    <Document
      title={`${basics.fullName || "Résumé"}`}
      author={basics.fullName}
      creator="Get hired"
    >
      <Page size="LETTER" style={styles.page}>
        <View style={styles.masthead}>
          <View style={{ flex: 1, paddingRight: 16 }}>
            <Text style={styles.name}>{basics.fullName || "Your Name"}</Text>
            {basics.headline ? (
              <Text style={styles.headline}>{basics.headline}</Text>
            ) : null}
            {contact.length > 0 ? (
              <Text style={styles.contact}>
                {contact.map((item, i) => (
                  <Text key={i}>
                    {i > 0 ? "   ·   " : ""}
                    {item.href ? (
                      <Link src={item.href} style={styles.contactLink}>
                        {item.text}
                      </Link>
                    ) : (
                      item.text
                    )}
                  </Text>
                ))}
              </Text>
            ) : null}
          </View>
          <Link src={portfolioUrl} style={styles.qrBlock}>
            {/* eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image has no alt prop */}
            <Image src={qrDataUrl} style={styles.qr} />
            <Text style={styles.qrCaption}>Scan for live portfolio</Text>
          </Link>
        </View>

        {basics.summary ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Summary</Text>
            <Text>{htmlToPlainText(basics.summary)}</Text>
          </View>
        ) : null}

        {data.experience.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Experience</Text>
            {data.experience.map((exp) => (
              <View key={exp.id} style={styles.item} wrap={false}>
                <View style={styles.itemHead}>
                  <Text style={styles.itemTitle}>
                    {exp.role || "Role"}
                    {exp.company ? (
                      <Text style={{ fontFamily: "Helvetica", color: soft }}>
                        {"  ·  "}
                        {exp.company}
                      </Text>
                    ) : null}
                  </Text>
                  <Text style={styles.dates}>
                    {formatRange(exp.startDate, exp.endDate, exp.current)}
                  </Text>
                </View>
                {exp.location ? (
                  <Text style={{ fontSize: 8, color: faint }}>
                    {exp.location}
                  </Text>
                ) : null}
                {htmlToLines(exp.highlights).map((line, i) => (
                  <View key={i} style={styles.bulletRow}>
                    <Text style={styles.bulletDot}>•</Text>
                    <Text style={styles.bulletText}>{line}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        ) : null}

        {data.education.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Education</Text>
            {data.education.map((edu) => (
              <View key={edu.id} style={styles.item} wrap={false}>
                <View style={styles.itemHead}>
                  <Text style={styles.itemTitle}>
                    {edu.institution || "Institution"}
                  </Text>
                  <Text style={styles.dates}>
                    {formatRange(edu.startDate, edu.endDate, false)}
                  </Text>
                </View>
                <Text style={styles.itemSub}>
                  {[edu.degree, edu.field].filter(Boolean).join(", ")}
                </Text>
                {edu.details ? <Text>{edu.details}</Text> : null}
              </View>
            ))}
          </View>
        ) : null}

        {data.skills.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Skills</Text>
            {data.skills.map((group) => (
              <Text key={group.id} style={styles.skillLine}>
                {group.category ? (
                  <Text style={{ fontFamily: "Helvetica-Bold" }}>
                    {group.category}:{" "}
                  </Text>
                ) : null}
                {group.items.join(" · ")}
              </Text>
            ))}
          </View>
        ) : null}

        {data.projects.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Projects</Text>
            {data.projects.map((project) => (
              <View key={project.id} style={styles.item} wrap={false}>
                <Text style={styles.itemTitle}>
                  {project.name || "Project"}
                  {project.url ? (
                    <Text style={{ fontFamily: "Helvetica", fontSize: 8 }}>
                      {"   "}
                      <Link src={http(project.url)} style={styles.contactLink}>
                        {strip(project.url)}
                      </Link>
                    </Text>
                  ) : null}
                </Text>
                {project.description ? (
                  <Text>{htmlToPlainText(project.description)}</Text>
                ) : null}
                {project.tech.length > 0 ? (
                  <Text style={{ fontSize: 8, color: faint }}>
                    {project.tech.join(" · ")}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}
      </Page>
    </Document>
  );
}

function strip(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

function http(url: string): string {
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}
