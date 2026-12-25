<%@ Page Language="C#" MasterPageFile="~/Site.master" AutoEventWireup="true" CodeFile="Uygulamalar.aspx.cs" Inherits="UygulamalarPage" %>
<asp:Content ID="TitleC" ContentPlaceHolderID="TitleContent" runat="server"><%= T("treatments_heading") %> — <%= ClinicNameEncoded %></asp:Content>
<asp:Content ID="MainC" ContentPlaceHolderID="MainContent" runat="server">
    <section class="section section-white">
        <div class="container">
            <div class="section-header">
                <div>
                    <p class="kicker"><%= T("treatments_kicker") %></p>
                    <h1 class="section-title font-display" style="font-size:38px;"><%= T("treatments_heading") %></h1>
                </div>
                <nav class="filter-bar" aria-label="Kategori filtresi">
                    <a class='<%= string.IsNullOrEmpty(SelectedCategory) ? "active" : "" %>' href="<%= ResolveUrl("~/Uygulamalar.aspx") %>"><%= T("treatments_all") %></a>
                    <asp:Repeater ID="rptCategories" runat="server">
                        <ItemTemplate>
                            <a class='<%# Convert.ToString(Container.DataItem) == SelectedCategory ? "active" : "" %>'
                               href='<%# ResolveUrl("~/Uygulamalar.aspx?cat=" + Server.UrlEncode(Convert.ToString(Container.DataItem))) %>'>
                                <%# SecurityHelper.Encode(Container.DataItem) %>
                            </a>
                        </ItemTemplate>
                    </asp:Repeater>
                </nav>
            </div>
            <div class="grid-3">
                <asp:Repeater ID="rptTreatments" runat="server">
                    <ItemTemplate>
                        <article class="card">
                            <div>
                                <p class="card-meta"><%# SecurityHelper.Encode(Eval("category")) %> · <%# SecurityHelper.Encode(Eval("duration")) %></p>
                                <h2><%# SecurityHelper.Encode(Eval("title")) %></h2>
                                <p style="margin-top:8px;"><%# SecurityHelper.Encode(Eval("shortDescription")) %></p>
                                <p style="margin-top:10px;font-size:13px;color:#64748B;"><%# SecurityHelper.Encode(Eval("details")) %></p>
                            </div>
                        </article>
                    </ItemTemplate>
                </asp:Repeater>
            </div>
        </div>
    </section>
</asp:Content>
