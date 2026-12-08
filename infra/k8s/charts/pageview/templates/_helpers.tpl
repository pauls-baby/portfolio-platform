{{/* Labels for one service. Call with (dict "root" $ "name" "<service name>") */}}
{{- define "pageview.selectorLabels" -}}
app.kubernetes.io/name: {{ .name }}
app.kubernetes.io/instance: {{ .root.Release.Name }}
{{- end }}

{{- define "pageview.labels" -}}
{{ include "pageview.selectorLabels" . }}
app.kubernetes.io/part-of: pageview
app.kubernetes.io/managed-by: {{ .root.Release.Service }}
helm.sh/chart: {{ .root.Chart.Name }}-{{ .root.Chart.Version }}
{{- end }}
