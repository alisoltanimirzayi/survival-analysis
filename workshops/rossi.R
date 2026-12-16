# Run from the course root: Rscript workshops/rossi.R
# Add --plots to draw the workshop figures in a PDF in the working directory.
library(survival)
d <- read.csv("data/rossi.csv")
stopifnot(nrow(d)==432, sum(d$arrest)==114, !anyNA(d), all(d$week>0))
print(range(d$week)); print(colSums(is.na(d)))
stopifnot(all(d$week %in% 1:52), all(d$arrest %in% 0:1), all(d$fin %in% 0:1),
          all(d$week[d$arrest==0]==52))
y <- with(d, Surv(week, arrest))
pooled <- survfit(y ~ 1, data=d, conf.type="log-log")
print(summary(pooled, times=c(26,52)))
stopifnot(is.na(summary(pooled)$table["median"]))
form <- Surv(week, arrest) ~ fin + age + race + wexp + mar + paro + prio
profile <- data.frame(fin=0:1, age=25, race=1, wexp=1, mar=0, paro=1, prio=3)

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

# Workshop II: adjusted Cox, time trend and predicted curves for matching profiles.
binary <- c("fin","race","wexp","mar","paro","arrest")
stopifnot(all(sapply(d[binary],function(x) all(x %in% 0:1))), all(d$age>0),all(d$prio>=0))
print(sapply(d[c("age","prio")],range))
simple <- coxph(Surv(week,arrest) ~ fin,data=d,ties="efron")
print(exp(coef(simple)))
fit <- coxph(form,data=d,ties="efron",x=TRUE)
print(coef(fit))
print(exp(cbind(HR=coef(fit),confint(fit))))
z <- cox.zph(fit,transform="identity")
print(z)
alternative <- coxph(update(form,. ~ . - wexp + strata(wexp)),data=d,ties="efron",x=TRUE)
print(exp(coef(alternative)))
print(cox.zph(alternative,transform="identity"))
# ctype=1 uses Breslow baseline hazard increments, as in lifelines.
pred <- survfit(fit,newdata=profile,ctype=1)
print(summary(pred,times=52)$surv)
stopifnot(max(abs(summary(pred,times=52)$surv-c(.7239622,.8016959)))<1e-5)

# Compare full likelihoods with identical rows, covariates and ancillary intercepts.
models <- lapply(c("weibull","lognormal","loglogistic"),function(f)survreg(form,data=d,dist=f))
names(models) <- c("Weibull","LogNormal","LogLogistic")
w <- models$Weibull
print(c(shape=1/w$scale, gamma=coef(w)["fin"], TR=exp(coef(w)["fin"])))
for (level in c(.9, .5)) {
  tt <- predict(w, newdata=profile, type="quantile", p=1-level)
  print(c(survival=level, weeks=tt, ratio=tt[2]/tt[1]))
}
for(name in names(models)){
  m <- models[[name]]
  print(predict(m,newdata=profile,type="quantile",p=.5))
  lp <- predict(m,newdata=profile,type="lp")
  z104 <- (log(104)-lp[1])/m$scale
  print(c(extrapolated.S104.no.fin=switch(name,Weibull=exp(-exp(z104)),
        LogNormal=pnorm(z104,lower.tail=FALSE),LogLogistic=plogis(z104,lower.tail=FALSE))))
  zz <- (log(52)-lp)/m$scale
  s52 <- switch(name,Weibull=exp(-exp(zz)),LogNormal=pnorm(zz,lower.tail=FALSE),
                LogLogistic=plogis(zz,lower.tail=FALSE))
  print(data.frame(model=name,AIC=AIC(m),BIC=BIC(m),TR.fin=exp(coef(m)["fin"]),
                   S52.no.fin=s52[1],S52.fin=s52[2]))
}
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

