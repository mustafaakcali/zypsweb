<%@ Application Language="C#" %>
<script runat="server">
    void Application_Start(object sender, EventArgs e)
    {
        // Baslangicta data klasorunun ve clinic-db.json dosyasinin hazir oldugundan emin ol
        ClinicStore.EnsureInitialized();
    }

    void Application_PreSendRequestHeaders(object sender, EventArgs e)
    {
        HttpApplication app = sender as HttpApplication;
        if (app != null && app.Context != null && app.Context.Response != null)
        {
            try
            {
                app.Context.Response.Headers.Remove("Server");
                app.Context.Response.Headers.Remove("X-AspNet-Version");
                app.Context.Response.Headers.Remove("X-Powered-By");
            }
            catch
            {
                // IIS classic pipeline'da bazi basliklar salt-okunur olabilir
            }
        }
    }
</script>
