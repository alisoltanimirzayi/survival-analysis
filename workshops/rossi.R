# Set the working directory to the folder containing rossi.csv.
# Workshop II only: Rscript rossi.R --session-two
# Both workshops: Rscript rossi.R (also works from the course root).
# Add --plots to write a PDF in the working directory.
second.only <- "--session-two" %in% commandArgs(trailingOnly=TRUE)
plots <- "--plots" %in% commandArgs(trailingOnly=TRUE)
# Step 01 Load the local data, or the bundled CSV from the course root.
paths <- file.path(getwd(),"rossi.csv")
if (file.exists("workshops/rossi.R") && file.exists("js/main.js"))
  paths <- c(paths, file.path(getwd(),"data","rossi.csv"))
input <- paths[file.exists(paths)][1]
if (is.na(input)) stop("Missing rossi.csv. Put it beside the code. Checked: ",
                       paste(paths, collapse=" ; "), call.=FALSE)
message("Reading ",input)
library(survival)
d <- read.csv(input)
stopifnot(nrow(d)==432, sum(d$arrest)==114, !anyNA(d), all(d$week>0))
print(range(d$week)); print(colSums(is.na(d)))
stopifnot(all(d$week %in% 1:52), all(d$arrest %in% 0:1), all(d$fin %in% 0:1),
          all(d$week[d$arrest==0]==52))
if (!second.only || plots) {
y <- with(d, Surv(week, arrest))
pooled <- survfit(y ~ 1, data=d, conf.type="log-log")
print(summary(pooled, times=c(26,52)))
stopifnot(is.na(summary(pooled)$table["median"]))
# Workshop I: Kaplan-Meier, Nelson-Aalen increments d/n and log-rank.
print(with(d,table(fin,arrest)))
km <- survfit(Surv(week,arrest) ~ fin,data=d,ctype=1,conf.type="log-log")
observed <- summary(km,times=c(13,26,39,52))
print(data.frame(group=observed$strata,week=observed$time,atRisk=observed$n.risk,
                 survival=observed$surv,cumhaz=observed$cumhaz,lo=observed$lower,hi=observed$upper))
stopifnot(max(abs(summary(km,times=52)$cumhaz-c(.3625,.2499))) < .0001)
comparison <- survdiff(Surv(week,arrest) ~ fin,data=d,rho=0)
print(comparison)
stopifnot(abs(comparison$chisq-3.83756958)<1e-6)

}

# Workshop II
binary <- c("fin","race","wexp","mar","paro","arrest")
stopifnot(all(sapply(d[binary],function(x) all(x %in% 0:1))), all(d$age>0),all(d$prio>=0))
print(sapply(d[c("age","prio")],range))
# [02] Counts and raw week-52 survival
print(with(d, table(fin, arrest)))
print(unique(d$week[d$arrest == 0]))
stopifnot(all(d$week[d$arrest == 0] == 52))
print(1 - with(d, tapply(arrest, fin, mean)))
# [end]

# [03] Cox models: simple and adjusted
simple <- coxph(Surv(week,arrest) ~ fin,
  data=d, ties='efron')
form <- Surv(week,arrest) ~ fin + age + race +
  wexp + mar + paro + prio
fit <- coxph(form, data=d, ties='efron', x=TRUE)
print(exp(coef(simple)))
print(exp(cbind(HR=coef(fit),confint(fit))))
# [end]

# [04] PH checks: untransformed event weeks
z <- cox.zph(fit, transform='identity')
print(z)
if (interactive()) {
  plot(z, var='age')
  plot(z, var='wexp')
}
# [end]

# [05] Separate baselines by work experience
f2 <- update(form,. ~ . - wexp + strata(wexp))
alt <- coxph(f2,data=d,ties='efron',x=TRUE)
print(exp(coef(alt)['fin']))
print(cox.zph(alt,transform='identity'))
# [end]

# [06] Primary Cox predictions: fin=0, then fin=1
profile <- data.frame(fin=0:1, age=25, race=1,
    wexp=1, mar=0, paro=1, prio=3)
pred <- survfit(fit,newdata=profile,ctype=1)
# [end]

# [06B] Week 52: Breslow increments with Efron coefficients
cat("Cox S52, fin 0 / 1:", summary(pred,times=52)$surv, "\n")
# [end]

# [07] Weibull AFT: shape, coefficient and time ratio
w <- survreg(form, data=d, dist='weibull')
k <- 1 / w$scale
g <- coef(w)['fin']
print(c(shape=k, coef=g, TR=exp(g)))
# [end]

# [07B] Weeks at survival 90% and 50%, fin=0 then fin=1
for (s in c(.9, .5)) {
  weeks <- predict(w, newdata=profile,
                   type="quantile", p=1-s)
  print(c(survival=s, weeks=weeks))
}
# [end]

# [08] Compare full likelihoods on the time scale: -2 log L, AIC, BIC
models <- list(Weibull=w,
  LogNormal=survreg(form,data=d,dist='lognormal'),
  LogLogistic=survreg(form,data=d,
                     dist='loglogistic'))
print(sapply(models, function(m)
  c(dev=-2*as.numeric(logLik(m)),
    AIC=AIC(m), BIC=BIC(m))))
# [end]

# [09] Model survival at weeks 52 and 104 (extrapolated), fin=0 then fin=1
for (name in names(models)) {
  m <- models[[name]]
  lp <- predict(m, newdata=profile, type="lp")
  for (week in c(52,104)) {
    zt <- (log(week)-lp)/m$scale
    s <- switch(name,
      Weibull=exp(-exp(zt)),
      LogNormal=pnorm(zt,lower.tail=FALSE),
      LogLogistic=plogis(zt,lower.tail=FALSE))
    cat(name, week, "fin 0 / 1:", s, "\n")
  }
}
# [end]
stopifnot(abs(AIC(models$Weibull)-1377.8331)<.01)
if("--plots" %in% commandArgs(trailingOnly=TRUE)){
  # A caller may set a durable output path for the requested PDF.
  out <- Sys.getenv("ROSSI_PLOT_FILE",unset=file.path(getwd(),"rossi-workshop-plots.pdf"))
  pdf(out)
  plot(pooled,mark.time=TRUE,xlab="Weeks since release",ylab="Survival without re-arrest")
  plot(km,col=1:2,lty=1:2,xlab="Weeks since release",ylab="Survival")
  plot(km,cumhaz=TRUE,col=1:2,lty=1:2,xlab="Weeks since release",ylab="Cumulative hazard")
  plot(z,var="age")
  plot(z,var="wexp")
  plot(pred,col=1:2,lty=1:2,xlab="Weeks since release",ylab="Conditional survival")
  dev.off()
  message("Saved ",out)
}

