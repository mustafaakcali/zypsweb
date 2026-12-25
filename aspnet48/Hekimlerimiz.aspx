<%@ Page Language="C#" MasterPageFile="~/Site.master" AutoEventWireup="true" CodeFile="Hekimlerimiz.aspx.cs" Inherits="HekimlerimizPage" %>
<asp:Content ID="TitleC" ContentPlaceHolderID="TitleContent" runat="server"><%= T("doctors_heading") %> — <%= ClinicNameEncoded %></asp:Content>
<asp:Content ID="MainC" ContentPlaceHolderID="MainContent" runat="server">
    <section class="section section-white">
        <div class="container">
            <div class="section-header">
                <div>
                    <p class="kicker"><%= T("doctors_kicker") %></p>
                    <h1 class="section-title font-display" style="font-size:38px;"><%= T("doctors_heading") %></h1>
                </div>
            </div>
            <div class="grid-3">
                <asp:Repeater ID="rptDoctors" runat="server">
                    <ItemTemplate>
                        <article class="doctor-card">
                            <div class="doctor-photo">
                                <%# RenderDoctorVisual(Eval("photoUrl"), Eval("name")) %>
                            </div>
                            <div class="doctor-body">
                                <div>
                                    <h2><%# SecurityHelper.Encode(Eval("name")) %></h2>
                                    <p class="doctor-bio"><%# SecurityHelper.Encode(Eval("bio")) %></p>
                                </div>
                                <a class="text-link" style="margin-top:16px;" href='<%# ResolveUrl("~/Default.aspx?doctor=" + Server.UrlEncode(Convert.ToString(Eval("id")))) + "#randevu" %>'>
                                    <%= T("home_book_btn") %> &rarr;
                                </a>
                            </div>
                        </article>
                    </ItemTemplate>
                </asp:Repeater>
            </div>
        </div>
    </section>
</asp:Content>
