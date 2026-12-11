import { ArrowRightIcon, HeartHandshakeIcon, UserRoundPlusIcon } from 'lucide-react';
import Link from 'next/link';
import PrimaryActionButtonHero from '@/components/navbar/PrimaryActionButtonHero';
import { Button } from '@/components/ui/button';
import { Card, CardFooter, CardHeader } from '@/components/ui/card';
import PageContainer from '@/components/ui/page-container';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TypoH2Var } from '@/components/ui/typo/typoComponents';

const cardClassName = 'min-h-56 justify-between sm:min-h-44';
const panelClassName = 'rounded-xl focus-visible:ring-2 focus-visible:ring-ring';

export function HomeSupportSection({ isEnrolled }: { isEnrolled: boolean }) {
  const donationCard = (
    <Card className={cardClassName}>
      <CardHeader className="text-center">
        {isEnrolled ? <h3 className="text-xl font-medium">Fes un donatiu</h3> : null}
        <p className="leading-relaxed text-muted-foreground">
          Pots fer una aportació puntual a través del portal Dono a mi Iglesia.
        </p>
      </CardHeader>
      <CardFooter className="justify-center">
        <Button asChild variant="outline">
          <Link href="/donacions">
            Com fer un donatiu
            <ArrowRightIcon aria-hidden="true" data-icon="inline-end" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );

  return (
    <section aria-labelledby="home-support" className="bg-secondary/20">
      <PageContainer className="py-12 md:py-16">
        <div className="mx-auto flex max-w-xl flex-col gap-6 sm:gap-8">
          <TypoH2Var id="home-support" className="text-center text-primary">
            Col·labora amb nosaltres
          </TypoH2Var>

          {isEnrolled ? donationCard : (
            <Tabs defaultValue="membership" className="gap-4">
              <TabsList aria-labelledby="home-support" className="min-h-11 w-full max-w-xs self-center">
                <TabsTrigger value="membership">
                  <UserRoundPlusIcon aria-hidden="true" />
                  Ser soci
                </TabsTrigger>
                <TabsTrigger value="donation">
                  <HeartHandshakeIcon aria-hidden="true" />
                  Fes un donatiu
                </TabsTrigger>
              </TabsList>

              <TabsContent value="membership" className={panelClassName}>
                <Card className={cardClassName}>
                  <CardHeader className="text-center">
                    <p className="leading-relaxed text-muted-foreground">
                      Amb la teva quota ajudes a mantenir les activitats i els
                      pelegrinatges dels Amics de Núria al llarg de l’any.
                    </p>
                  </CardHeader>
                  <CardFooter className="justify-center">
                    <PrimaryActionButtonHero isEnrolled={false} />
                  </CardFooter>
                </Card>
              </TabsContent>

              <TabsContent value="donation" className={panelClassName}>
                {donationCard}
              </TabsContent>
            </Tabs>
          )}
        </div>
      </PageContainer>
    </section>
  );
}
