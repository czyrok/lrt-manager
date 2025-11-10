export class XmlFormatterEditorLayoutShared {
	public static format(cource: string): string {
		const xmlDocument: Document = new DOMParser().parseFromString(
			cource,
			'application/xml'
		)

		const xsltDocument: Document = new DOMParser().parseFromString(
			`<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
                <xsl:strip-space elements="*"/>
                <xsl:template match="para[content-style][not(text())]">
                    <xsl:value-of select="normalize-space(.)"/>
                </xsl:template>
                <xsl:template match="node()|@*">
                    <xsl:copy><xsl:apply-templates select="node()|@*"/></xsl:copy>
                </xsl:template>
                <xsl:output indent="yes"/>
            </xsl:stylesheet>`,
			'application/xml'
		)

		const xsltProcessor: XSLTProcessor = new XSLTProcessor()

		xsltProcessor.importStylesheet(xsltDocument)

		const formattedXmlDocument: Document =
			xsltProcessor.transformToDocument(xmlDocument)

		const result: string = new XMLSerializer().serializeToString(
			formattedXmlDocument
		)

		return result
	}
}
