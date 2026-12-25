<%@ Page Language="C#" MasterPageFile="~/Site.master" AutoEventWireup="true" CodeFile="Default.aspx.cs" Inherits="DefaultPage" %>
<asp:Content ID="TitleC" ContentPlaceHolderID="TitleContent" runat="server">Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği</asp:Content>
<asp:Content ID="MainC" ContentPlaceHolderID="MainContent" runat="server">
    <!-- 4 Fotografli Hero Slider (01/04 sayaci olmadan) -->
    <section class="hero-slider" id="heroSlider">
        <asp:Repeater ID="rptSlides" runat="server">
            <ItemTemplate>
                <div class='<%# Container.ItemIndex == 0 ? "hero-slide active" : "hero-slide" %>'
                     style='<%# "background-image:url(\x27" + ResolveImageUrl(Eval("imageUrl")) + "\x27)" %>'>
                    <div class="hero-scrim">
                        <div class="container">
                            <div class="hero-copy">
                                <p class="hero-kicker"><%# SecurityHelper.Encode(Eval("kicker")) %></p>
                                <h1 class="font-display"><%# SecurityHelper.Encode(Eval("title")) %></h1>
                                <p class="hero-sub"><%# SecurityHelper.Encode(Eval("subtitle")) %></p>
                                <a class="btn-primary" href="#randevu"><%# SecurityHelper.Encode(Eval("ctaLabel")) %></a>
                            </div>
                        </div>
                    </div>
                </div>
            </ItemTemplate>
        </asp:Repeater>
        <button type="button" class="hero-arrow prev" aria-label="Önceki" onclick="moveSlide(-1)">&#8249;</button>
        <button type="button" class="hero-arrow next" aria-label="Sonraki" onclick="moveSlide(1)">&#8250;</button>
        <div class="hero-dots" id="heroDots">
            <asp:Repeater ID="rptDots" runat="server">
                <ItemTemplate>
                    <button type="button" class='<%# Container.ItemIndex == 0 ? "hero-dot active" : "hero-dot" %>'
                            aria-label="Slayt" onclick="setSlide(<%# Container.ItemIndex %>)"></button>
                </ItemTemplate>
            </asp:Repeater>
        </div>
    </section>

    <!-- Uygulamalar Ozeti -->
    <section class="section section-white">
        <div class="container">
            <div class="section-header">
                <div>
                    <p class="kicker"><%= T("home_treatments_kicker") %></p>
                    <h2 class="section-title font-display"><%= T("home_treatments_heading") %></h2>
                </div>
                <a class="text-link" href="<%= ResolveUrl("~/Uygulamalar.aspx") %>"><%= T("home_all_treatments") %> &rarr;</a>
            </div>
            <div class="grid-3">
                <asp:Repeater ID="rptTreatments" runat="server">
                    <ItemTemplate>
                        <article class="card">
                            <div>
                                <p class="card-meta"><%# SecurityHelper.Encode(Eval("category")) %> · <%# SecurityHelper.Encode(Eval("duration")) %></p>
                                <h3><%# SecurityHelper.Encode(Eval("title")) %></h3>
                                <p><%# SecurityHelper.Encode(Eval("shortDescription")) %></p>
                            </div>
                        </article>
                    </ItemTemplate>
                </asp:Repeater>
            </div>
        </div>
    </section>

    <!-- Hekimlerimiz Ozeti (unvan ve deneyim yili satiri olmadan) -->
    <section class="section">
        <div class="container">
            <div class="section-header">
                <div>
                    <p class="kicker"><%= T("home_doctors_kicker") %></p>
                    <h2 class="section-title font-display"><%= T("home_doctors_heading") %></h2>
                </div>
                <a class="text-link" href="<%= ResolveUrl("~/Hekimlerimiz.aspx") %>"><%= T("home_all_doctors") %> &rarr;</a>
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
                                    <h3><%# SecurityHelper.Encode(Eval("name")) %></h3>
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

    <!-- Online Randevu (uygulama secimi olmadan) -->
    <section id="randevu" class="section section-soft">
        <div class="container booking-layout">
            <div>
                <p class="kicker"><%= T("appt_kicker") %></p>
                <h2 class="section-title font-display"><%= T("appt_heading") %></h2>
                <p class="page-subtitle"><%= T("appt_desc") %></p>
            </div>
            <div class="panel-card">
                <asp:HiddenField ID="hfCsrf" runat="server" />
                <asp:Label ID="lblBookingNotice" runat="server" CssClass="notice" Visible="false" />

                <div class="form-grid-2">
                    <div class="field">
                        <label><%= T("appt_name") %></label>
                        <asp:TextBox ID="txtName" runat="server" CssClass="input" MaxLength="120" />
                    </div>
                    <div class="field">
                        <label><%= T("appt_phone") %></label>
                        <asp:TextBox ID="txtPhone" runat="server" CssClass="input" MaxLength="30" />
                    </div>
                </div>

                <div class="form-grid-3">
                    <div class="field">
                        <label><%= T("appt_email") %></label>
                        <asp:TextBox ID="txtEmail" runat="server" CssClass="input" TextMode="Email" MaxLength="160" />
                    </div>
                    <div class="field">
                        <label><%= T("appt_doctor") %></label>
                        <asp:DropDownList ID="ddlDoctor" runat="server" CssClass="select" />
                    </div>
                    <div class="field">
                        <label><%= T("appt_date") %></label>
                        <asp:TextBox ID="txtDate" runat="server" CssClass="input" TextMode="Date" />
                    </div>
                </div>

                <div class="form-grid-2">
                    <div class="field">
                        <label><%= T("appt_time") %></label>
                        <asp:DropDownList ID="ddlTime" runat="server" CssClass="select">
                            <asp:ListItem Text="09:00" Value="09:00" />
                            <asp:ListItem Text="09:30" Value="09:30" />
                            <asp:ListItem Text="10:00" Value="10:00" />
                            <asp:ListItem Text="10:30" Value="10:30" Selected="True" />
                            <asp:ListItem Text="11:00" Value="11:00" />
                            <asp:ListItem Text="11:30" Value="11:30" />
                            <asp:ListItem Text="13:30" Value="13:30" />
                            <asp:ListItem Text="14:00" Value="14:00" />
                            <asp:ListItem Text="14:30" Value="14:30" />
                            <asp:ListItem Text="15:00" Value="15:00" />
                            <asp:ListItem Text="15:30" Value="15:30" />
                            <asp:ListItem Text="16:00" Value="16:00" />
                            <asp:ListItem Text="16:30" Value="16:30" />
                            <asp:ListItem Text="17:00" Value="17:00" />
                            <asp:ListItem Text="17:30" Value="17:30" />
                            <asp:ListItem Text="18:00" Value="18:00" />
                        </asp:DropDownList>
                    </div>
                    <div class="field">
                        <label><%= T("appt_notes") %></label>
                        <asp:TextBox ID="txtNotes" runat="server" CssClass="input" MaxLength="600" />
                    </div>
                </div>

                <asp:Button ID="btnBook" runat="server" CssClass="btn-primary" OnClick="btnBook_Click" />
            </div>
        </div>
    </section>

    <script type="text/javascript">
        (function () {
            var current = 0;
            var slides = document.querySelectorAll('#heroSlider .hero-slide');
            var dots = document.querySelectorAll('#heroDots .hero-dot');
            if (!slides || slides.length === 0) return;

            function show(index) {
                current = (index + slides.length) % slides.length;
                for (var i = 0; i < slides.length; i++) {
                    slides[i].classList.toggle('active', i === current);
                }
                for (var j = 0; j < dots.length; j++) {
                    dots[j].classList.toggle('active', j === current);
                }
            }

            window.moveSlide = function (delta) { show(current + delta); };
            window.setSlide = function (index) { show(index); };

            if (slides.length > 1) {
                setInterval(function () { show(current + 1); }, 5000);
            }
        })();
    </script>
</asp:Content>
